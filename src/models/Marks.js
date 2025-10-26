const db = require('../config/database');

class Marks {
    constructor(data) {
        this.studentid = data.studentid;
        this.subjectid = data.subjectid;
        this.examtype = data.examtype;
        this.marks = data.marks;
        this.totalmarks = data.totalmarks;
        this.markspercentage = data.markspercentage;
    }

    static async findAll() {
        try {
            const [rows] = await db.query(`
                SELECT m.*,
                       s.name as student_name,
                       sub.name as subject_name,
                       c.classid
                FROM marks m
                JOIN student s ON m.studentid = s.studentid
                JOIN subjects sub ON m.subjectid = sub.subject_id
                JOIN class c ON s.classid = c.classid
                ORDER BY s.name, sub.name, m.examtype
            `);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async findByStudent(studentId) {
        try {
            const [rows] = await db.query(`
                SELECT m.*,
                       s.name as student_name,
                       sub.name as subject_name
                FROM marks m
                JOIN student s ON m.studentid = s.studentid
                JOIN subjects sub ON m.subjectid = sub.subject_id
                WHERE m.studentid = ?
                ORDER BY sub.name, m.examtype
            `, [studentId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async findBySubject(subjectId) {
        try {
            const [rows] = await db.query(`
                SELECT m.*,
                       s.name as student_name,
                       sub.name as subject_name
                FROM marks m
                JOIN student s ON m.studentid = s.studentid
                JOIN subjects sub ON m.subjectid = sub.subject_id
                WHERE m.subjectid = ?
                ORDER BY s.name, m.examtype
            `, [subjectId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async findByExamType(examType, classId) {
        try {
            const [rows] = await db.query(`
                SELECT m.*,
                       s.name as student_name,
                       sub.name as subject_name
                FROM marks m
                JOIN student s ON m.studentid = s.studentid
                JOIN subjects sub ON m.subjectid = sub.subject_id
                WHERE m.examtype = ? AND s.classid = ?
                ORDER BY s.name, sub.name
            `, [examType, classId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async save() {
        try {
            const [result] = await db.query(
                'INSERT INTO marks (studentid, subjectid, examtype, marks, totalmarks) VALUES (?, ?, ?, ?, ?)',
                [this.studentid, this.subjectid, this.examtype, this.marks, this.totalmarks]
            );
            await this.calculatePercentage();
            return this;
        } catch (error) {
            throw error;
        }
    }

    async update() {
        try {
            await db.query(
                'UPDATE marks SET marks = ?, totalmarks = ? WHERE studentid = ? AND subjectid = ? AND examtype = ?',
                [this.marks, this.totalmarks, this.studentid, this.subjectid, this.examtype]
            );
            await this.calculatePercentage();
            return this;
        } catch (error) {
            throw error;
        }
    }

    static async delete(studentId, subjectId, examType) {
        try {
            await db.query(
                'DELETE FROM marks WHERE studentid = ? AND subjectid = ? AND examtype = ?',
                [studentId, subjectId, examType]
            );
            return true;
        } catch (error) {
            throw error;
        }
    }

    // Additional marks-specific methods
    async calculatePercentage() {
        try {
            const percentage = (this.marks / this.totalmarks) * 100;
            await db.query(
                'UPDATE marks SET markspercentage = ? WHERE studentid = ? AND subjectid = ? AND examtype = ?',
                [percentage, this.studentid, this.subjectid, this.examtype]
            );
            this.markspercentage = percentage;
            return percentage;
        } catch (error) {
            throw error;
        }
    }

    static async getStudentReport(studentId) {
        try {
            const [rows] = await db.query(`
                SELECT 
                    s.name as student_name,
                    sub.name as subject_name,
                    m.examtype,
                    m.marks,
                    m.totalmarks,
                    m.markspercentage,
                    CASE 
                        WHEN m.markspercentage >= 90 THEN 'A+'
                        WHEN m.markspercentage >= 80 THEN 'A'
                        WHEN m.markspercentage >= 70 THEN 'B'
                        WHEN m.markspercentage >= 60 THEN 'C'
                        WHEN m.markspercentage >= 50 THEN 'D'
                        ELSE 'F'
                    END as grade
                FROM marks m
                JOIN student s ON m.studentid = s.studentid
                JOIN subjects sub ON m.subjectid = sub.subject_id
                WHERE m.studentid = ?
                ORDER BY sub.name, m.examtype
            `, [studentId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getClassReport(classId, examType) {
        try {
            const [rows] = await db.query(`
                SELECT 
                    s.name as student_name,
                    AVG(m.markspercentage) as average_percentage,
                    COUNT(DISTINCT m.subjectid) as total_subjects,
                    SUM(m.marks) as total_marks,
                    SUM(m.totalmarks) as total_possible_marks,
                    CASE 
                        WHEN AVG(m.markspercentage) >= 90 THEN 'A+'
                        WHEN AVG(m.markspercentage) >= 80 THEN 'A'
                        WHEN AVG(m.markspercentage) >= 70 THEN 'B'
                        WHEN AVG(m.markspercentage) >= 60 THEN 'C'
                        WHEN AVG(m.markspercentage) >= 50 THEN 'D'
                        ELSE 'F'
                    END as overall_grade
                FROM marks m
                JOIN student s ON m.studentid = s.studentid
                WHERE s.classid = ? AND m.examtype = ?
                GROUP BY s.studentid, s.name
                ORDER BY average_percentage DESC
            `, [classId, examType]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getSubjectToppers(subjectId, examType, limit = 5) {
        try {
            const [rows] = await db.query(`
                SELECT 
                    s.name as student_name,
                    m.marks,
                    m.totalmarks,
                    m.markspercentage,
                    c.classid
                FROM marks m
                JOIN student s ON m.studentid = s.studentid
                JOIN class c ON s.classid = c.classid
                WHERE m.subjectid = ? AND m.examtype = ?
                ORDER BY m.markspercentage DESC
                LIMIT ?
            `, [subjectId, examType, limit]);
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Marks; 