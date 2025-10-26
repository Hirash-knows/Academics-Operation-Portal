const db = require('../config/database');

class Student {
    constructor(data) {
        this.studentid = data.studentid;
        this.name = data.name;
        this.email = data.email;
        this.classid = data.classid;
        this.rollno = data.rollno;
        this.password = data.password;
    }

    static async getProfile(studentId) {
        try {
            const [rows] = await db.query(`
                SELECT s.*, c.classid as class_id, c.student_count,
                       t.name as class_teacher_name
                FROM student s
                JOIN class c ON s.classid = c.classid
                LEFT JOIN teacher t ON c.class_teacherid = t.tid
                WHERE s.studentid = ?
            `, [studentId]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    static async getAttendance(studentId) {
        try {
            const [rows] = await db.query(`
                SELECT a.*, 
                       DATE_FORMAT(a.date, '%Y-%m-%d') as formatted_date
                FROM attendance a
                WHERE a.studentid = ?
                ORDER BY a.date DESC
            `, [studentId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getMarks(studentId) {
        try {
            const [rows] = await db.query(`
                SELECT m.*, s.name as subject_name
                FROM marks m
                JOIN subjects s ON m.subjectid = s.subject_id
                WHERE m.studentid = ?
                ORDER BY s.name, m.examtype
            `, [studentId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getTimetable(studentId) {
        try {
            const [rows] = await db.query(`
                SELECT 
                    t.id,
                    t.dayofweek as day,
                    t.starttime,
                    t.endtime,
                    s.name as subject_name,
                    CONCAT(tc.name, ' (', tc.tid, ')') as teacher_name
                FROM timetable t
                JOIN subjects s ON t.subjectid = s.subject_id
                JOIN teacher tc ON s.teacherid = tc.tid
                WHERE t.classid = (SELECT classid FROM student WHERE studentid = ?)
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
            `, [studentId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async findAll() {
        try {
            const [rows] = await db.query('SELECT * FROM student');
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async findById(id) {
        try {
            const [rows] = await db.query('SELECT * FROM student WHERE studentid = ?', [id]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    static async findByEmail(email) {
        try {
            const [rows] = await db.query('SELECT * FROM student WHERE email = ?', [email]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    async save() {
        try {
            const [result] = await db.query(
                'INSERT INTO student (classid, name, email, password, address, dob, phoneno, parentname) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                [this.classid, this.name, this.email, this.password, this.address, this.dob, this.phoneno, this.parentname]
            );
            this.studentid = result.insertId;
            return this;
        } catch (error) {
            throw error;
        }
    }

    async update() {
        try {
            await db.query(
                'UPDATE student SET classid = ?, name = ?, email = ?, address = ?, dob = ?, phoneno = ?, parentname = ? WHERE studentid = ?',
                [this.classid, this.name, this.email, this.address, this.dob, this.phoneno, this.parentname, this.studentid]
            );
            return this;
        } catch (error) {
            throw error;
        }
    }

    static async delete(id) {
        try {
            await db.query('DELETE FROM student WHERE studentid = ?', [id]);
            return true;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Student; 