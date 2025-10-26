const db = require('../config/database');

class Subject {
    constructor(data) {
        this.subject_id = data.subject_id;
        this.name = data.name;
        this.classid = data.classid;
        this.teacherid = data.teacherid;
    }

    static async findAll() {
        try {
            const [rows] = await db.query(`
                SELECT s.*, 
                       t.name as teacher_name,
                       c.student_count as class_size
                FROM subjects s
                LEFT JOIN teacher t ON s.teacherid = t.tid
                LEFT JOIN class c ON s.classid = c.classid
            `);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async findById(id) {
        try {
            const [rows] = await db.query(`
                SELECT s.*, 
                       t.name as teacher_name,
                       c.student_count as class_size
                FROM subjects s
                LEFT JOIN teacher t ON s.teacherid = t.tid
                LEFT JOIN class c ON s.classid = c.classid
                WHERE s.subject_id = ?
            `, [id]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    async save() {
        try {
            const [result] = await db.query(
                'INSERT INTO subjects (name, classid, teacherid) VALUES (?, ?, ?)',
                [this.name, this.classid, this.teacherid]
            );
            this.subject_id = result.insertId;
            return this;
        } catch (error) {
            throw error;
        }
    }

    async update() {
        try {
            await db.query(
                'UPDATE subjects SET name = ?, classid = ?, teacherid = ? WHERE subject_id = ?',
                [this.name, this.classid, this.teacherid, this.subject_id]
            );
            return this;
        } catch (error) {
            throw error;
        }
    }

    static async delete(id) {
        try {
            await db.query('DELETE FROM subjects WHERE subject_id = ?', [id]);
            return true;
        } catch (error) {
            throw error;
        }
    }

    // Additional subject-specific methods
    static async findByClass(classId) {
        try {
            const [rows] = await db.query(`
                SELECT s.*, 
                       t.name as teacher_name,
                       c.student_count as class_size
                FROM subjects s
                LEFT JOIN teacher t ON s.teacherid = t.tid
                LEFT JOIN class c ON s.classid = c.classid
                WHERE s.classid = ?
            `, [classId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async findByTeacher(teacherId) {
        try {
            const [rows] = await db.query(`
                SELECT s.*, 
                       c.student_count as class_size
                FROM subjects s
                LEFT JOIN class c ON s.classid = c.classid
                WHERE s.teacherid = ?
            `, [teacherId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    // Get student marks for a subject
    static async getStudentMarks(subjectId) {
        try {
            const [rows] = await db.query(`
                SELECT m.*, 
                       s.name as student_name,
                       s.email as student_email
                FROM marks m
                JOIN student s ON m.studentid = s.studentid
                WHERE m.subjectid = ?
                ORDER BY s.name, m.examtype
            `, [subjectId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    // Get timetable entries for a subject
    static async getTimetable(subjectId) {
        try {
            const [rows] = await db.query(`
                SELECT t.*, 
                       c.classid,
                       tc.name as teacher_name
                FROM timetable t
                JOIN subjects s ON t.subjectid = s.subject_id
                JOIN class c ON t.classid = c.classid
                LEFT JOIN teacher tc ON s.teacherid = tc.tid
                WHERE t.subjectid = ?
                ORDER BY 
                    CASE 
                        WHEN dayofweek = 'Monday' THEN 1
                        WHEN dayofweek = 'Tuesday' THEN 2
                        WHEN dayofweek = 'Wednesday' THEN 3
                        WHEN dayofweek = 'Thursday' THEN 4
                        WHEN dayofweek = 'Friday' THEN 5
                        ELSE 6
                    END,
                    starttime
            `, [subjectId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Subject; 