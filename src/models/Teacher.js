const db = require('../config/database');

class Teacher {
    constructor(data) {
        this.teacherid = data.teacherid;
        this.name = data.name;
        this.email = data.email;
    }

    static async getProfile(teacherId) {
        try {
            const [rows] = await db.query(`
                SELECT t.*, GROUP_CONCAT(DISTINCT s.name) as subjects
                FROM teacher t
                LEFT JOIN subjects s ON t.tid = s.teacherid
                WHERE t.tid = ?
                GROUP BY t.tid
            `, [teacherId]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    static async getSubjects(teacherId) {
        try {
            const [rows] = await db.query(`
                SELECT 
                    s.subject_id,
                    s.name as subject_name,
                    s.classid,
                    CONCAT('Class ', c.classid) as class_name
                FROM subjects s
                JOIN class c ON s.classid = c.classid
                WHERE s.teacherid = ?
                ORDER BY c.classid, s.name
            `, [teacherId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getTimetable(teacherId) {
        try {
            const [rows] = await db.query(`
                SELECT 
                    t.id,
                    t.dayofweek as day,
                    t.starttime,
                    t.endtime,
                    s.name as subject_name,
                    CONCAT('Class ', c.classid) as class_name,
                    c.classid
                FROM timetable t
                JOIN subjects s ON t.subjectid = s.subject_id
                JOIN class c ON t.classid = c.classid
                WHERE s.teacherid = ?
                ORDER BY 
                    CASE 
                        WHEN t.dayofweek = 'Monday' THEN 1
                        WHEN t.dayofweek = 'Tuesday' THEN 2
                        WHEN t.dayofweek = 'Wednesday' THEN 3
                        WHEN t.dayofweek = 'Thursday' THEN 4
                        WHEN t.dayofweek = 'Friday' THEN 5
                        ELSE 6
                    END,
                    t.starttime
            `, [teacherId]);
            console.log('Timetable query result:', rows);
            return rows;
        } catch (error) {
            console.error('Error in getTimetable:', error);
            throw error;
        }
    }

    static async getStudentsBySubject(subjectId) {
        try {
            const [rows] = await db.query(`
                SELECT s.studentid, s.name, s.rollno, c.name as class_name
                FROM student s
                JOIN class c ON s.classid = c.classid
                WHERE c.classid = (SELECT classid FROM subjects WHERE subjectid = ?)
                ORDER BY s.rollno
            `, [subjectId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async markAttendance(attendanceData) {
        try {
            const { subjectId, date, studentAttendance } = attendanceData;
            
            await db.query('START TRANSACTION');

            // Delete existing attendance for the date and students
            await db.query(`
                DELETE a FROM attendance a
                WHERE a.studentid IN (
                    SELECT s.studentid 
                    FROM student s 
                    JOIN subjects sub ON s.classid = sub.classid 
                    WHERE sub.subject_id = ?
                ) AND a.date = ?
            `, [subjectId, date]);

            // Insert new attendance records
            for (const record of studentAttendance) {
                await db.query(
                    'INSERT INTO attendance (studentid, date, status) VALUES (?, ?, ?)',
                    [record.studentId, date, record.status]
                );

                // Update attendance percentage
                await db.query(`
                    UPDATE attendance a
                    SET attendance_percentage = (
                        SELECT (COUNT(CASE WHEN status = 'present' THEN 1 END) * 100.0 / COUNT(*))
                        FROM attendance
                        WHERE studentid = ? AND date <= ?
                    )
                    WHERE studentid = ? AND date = ?
                `, [record.studentId, date, record.studentId, date]);
            }

            await db.query('COMMIT');
            return true;
        } catch (error) {
            await db.query('ROLLBACK');
            throw error;
        }
    }

    static async getAttendance(subjectId, date) {
        try {
            const [rows] = await db.query(`
                SELECT 
                    s.studentid,
                    s.name as student_name,
                    s.rollno,
                    COALESCE(a.status, 'absent') as status,
                    COALESCE(a.attendance_percentage, 0) as attendance_percentage
                FROM student s
                LEFT JOIN attendance a ON s.studentid = a.studentid 
                    AND a.date = ?
                WHERE s.classid = (
                    SELECT classid 
                    FROM subjects 
                    WHERE subject_id = ?
                )
                ORDER BY s.rollno
            `, [date, subjectId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async markStudentMarks(marksData) {
        try {
            const { subjectId, examtype, studentMarks } = marksData;
            
            await db.query('START TRANSACTION');

            // Delete existing marks for the exam and subject
            await db.query(
                'DELETE FROM marks WHERE subjectid = ? AND examtype = ?',
                [subjectId, examtype]
            );

            // Insert new marks records
            for (const record of studentMarks) {
                const totalmarks = 100; // Default total marks
                const markspercentage = (record.marks / totalmarks) * 100;
                
                await db.query(
                    'INSERT INTO marks (studentid, subjectid, examtype, marks, totalmarks, markspercentage) VALUES (?, ?, ?, ?, ?, ?)',
                    [record.studentId, subjectId, examtype, record.marks, totalmarks, markspercentage]
                );
            }

            await db.query('COMMIT');
            return true;
        } catch (error) {
            await db.query('ROLLBACK');
            throw error;
        }
    }

    static async getStudentMarks(subjectId, examtype) {
        try {
            const [rows] = await db.query(`
                SELECT 
                    m.studentid,
                    s.name as student_name,
                    m.marks,
                    m.totalmarks,
                    m.markspercentage,
                    m.examtype
                FROM marks m
                JOIN student s ON m.studentid = s.studentid
                WHERE m.subjectid = ? AND m.examtype = ?
                ORDER BY s.name
            `, [subjectId, examtype]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async isClassTeacher(teacherId, classId) {
        try {
            console.log('Debug - Checking isClassTeacher - Teacher ID:', teacherId, 'Class ID:', classId);
            const [rows] = await db.query(
                'SELECT * FROM class WHERE class_teacherid = ? AND classid = ?',
                [teacherId, classId]
            );
            console.log('Debug - isClassTeacher query result:', rows);
            return rows.length > 0;
        } catch (error) {
            console.error('Debug - isClassTeacher error:', error);
            throw error;
        }
    }

    static async getStudentsByClass(classId) {
        try {
            const [rows] = await db.query(`
                SELECT studentid, name, email, phoneno, parentname
                FROM student
                WHERE classid = ?
                ORDER BY name
            `, [classId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async markClassAttendance({ classId, date, attendanceRecords, classteacherid }) {
        try {
            console.log('Marking attendance with data:', { classId, date, attendanceRecords, classteacherid });

            if (!classId || !date || !attendanceRecords || !Array.isArray(attendanceRecords)) {
                throw new Error('Invalid attendance data provided');
            }

            await db.query('START TRANSACTION');

            // Delete existing attendance for the date and students in the class
            await db.query(`
                DELETE a FROM attendance a
                JOIN student s ON a.studentid = s.studentid
                WHERE s.classid = ? AND a.date = ?
            `, [classId, date]);

            // Insert new attendance records
            for (const record of attendanceRecords) {
                if (!record.studentId || !record.status) {
                    throw new Error('Invalid attendance record format');
                }

                console.log('Processing attendance record:', record);

                // First check if the student belongs to the class
                const [studentCheck] = await db.query(
                    'SELECT studentid FROM student WHERE studentid = ? AND classid = ?',
                    [record.studentId, classId]
                );

                if (studentCheck.length === 0) {
                    throw new Error(`Student ${record.studentId} does not belong to class ${classId}`);
                }

                // Insert the attendance record with only valid columns
                await db.query(
                    'INSERT INTO attendance (studentid, date, status) VALUES (?, ?, ?)',
                    [record.studentId, date, record.status]
                );

                // Calculate and update attendance percentage
                await db.query(`
                    UPDATE attendance a
                    SET attendance_percentage = (
                        SELECT percentage
                        FROM (
                            SELECT 
                                (COUNT(CASE WHEN status = 'present' THEN 1 END) * 100.0 / COUNT(*)) as percentage
                            FROM attendance
                            WHERE studentid = ? AND date <= ?
                        ) as calc
                    )
                    WHERE studentid = ? AND date = ?
                `, [record.studentId, date, record.studentId, date]);
            }

            await db.query('COMMIT');
            return true;
        } catch (error) {
            console.error('Error in markClassAttendance:', error);
            await db.query('ROLLBACK');
            throw error;
        }
    }

    static async getClassAttendance(classId, date) {
        try {
            const [rows] = await db.query(`
                SELECT 
                    s.studentid,
                    s.name as student_name,
                    COALESCE(a.status, 'absent') as status,
                    COALESCE(a.attendance_percentage, 0) as attendance_percentage
                FROM student s
                LEFT JOIN attendance a ON s.studentid = a.studentid 
                    AND a.date = ?
                WHERE s.classid = ?
                ORDER BY s.name
            `, [date, classId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getTeacherClasses(teacherId) {
        try {
            const [rows] = await db.query(`
                SELECT c.*, 
                       COUNT(s.studentid) as current_student_count
                FROM class c
                LEFT JOIN student s ON c.classid = s.classid
                WHERE c.class_teacherid = ?
                GROUP BY c.classid
            `, [teacherId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Teacher; 