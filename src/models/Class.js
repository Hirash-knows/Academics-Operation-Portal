const db = require('../config/database');

class Class {
    constructor(data) {
        this.classid = data.classid;
        this.class_teacherid = data.class_teacherid;
        this.student_count = data.student_count;
    }

    static async findAll() {
        try {
            const [rows] = await db.query(`
                SELECT c.*, 
                       t.name as teacher_name,
                       COUNT(s.studentid) as current_student_count
                FROM class c
                LEFT JOIN teacher t ON c.class_teacherid = t.tid
                LEFT JOIN student s ON c.classid = s.classid
                GROUP BY c.classid
            `);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async findById(id) {
        try {
            const [rows] = await db.query(`
                SELECT c.*, 
                       t.name as teacher_name,
                       COUNT(s.studentid) as current_student_count
                FROM class c
                LEFT JOIN teacher t ON c.class_teacherid = t.tid
                LEFT JOIN student s ON c.classid = s.classid
                WHERE c.classid = ?
                GROUP BY c.classid
            `, [id]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    async save() {
        try {
            const [result] = await db.query(
                'INSERT INTO class (class_teacherid, student_count) VALUES (?, ?)',
                [this.class_teacherid, this.student_count]
            );
            this.classid = result.insertId;
            return this;
        } catch (error) {
            throw error;
        }
    }

    async update() {
        try {
            await db.query(
                'UPDATE class SET class_teacherid = ?, student_count = ? WHERE classid = ?',
                [this.class_teacherid, this.student_count, this.classid]
            );
            return this;
        } catch (error) {
            throw error;
        }
    }

    static async delete(id) {
        try {
            await db.query('DELETE FROM class WHERE classid = ?', [id]);
            return true;
        } catch (error) {
            throw error;
        }
    }

    // Additional class-specific methods
    static async getStudents(classId) {
        try {
            const [rows] = await db.query(
                'SELECT * FROM student WHERE classid = ?',
                [classId]
            );
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getSubjects(classId) {
        try {
            const [rows] = await db.query(`
                SELECT s.*, t.name as teacher_name
                FROM subjects s
                LEFT JOIN teacher t ON s.teacherid = t.tid
                WHERE s.classid = ?
            `, [classId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getTimeTable(classId) {
        try {
            const [rows] = await db.query(`
                SELECT t.*, s.name as subject_name, tc.name as teacher_name
                FROM timetable t
                LEFT JOIN subjects s ON t.subjectid = s.subject_id
                LEFT JOIN teacher tc ON s.teacherid = tc.tid
                WHERE t.classid = ?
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
            `, [classId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async updateStudentCount(classId) {
        try {
            const [result] = await db.query(`
                UPDATE class c 
                SET student_count = (
                    SELECT COUNT(*) 
                    FROM student s 
                    WHERE s.classid = ?
                )
                WHERE c.classid = ?
            `, [classId, classId]);
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Class; 