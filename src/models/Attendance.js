const db = require('../config/database');

class Attendance {
    constructor(data) {
        this.studentid = data.studentid;
        this.date = data.date;
        this.status = data.status;
        this.attendance_percentage = data.attendance_percentage;
    }

    static async findByStudent(studentId) {
        try {
            const [rows] = await db.query(`
                SELECT a.*,
                       s.name as student_name
                FROM attendance a
                JOIN student s ON a.studentid = s.studentid
                WHERE a.studentid = ?
                ORDER BY a.date DESC
            `, [studentId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async findByClass(classId, date) {
        try {
            const [rows] = await db.query(`
                SELECT a.*,
                       s.name as student_name
                FROM attendance a
                JOIN student s ON a.studentid = s.studentid
                WHERE s.classid = ? AND a.date = ?
                ORDER BY s.name
            `, [classId, date]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async save() {
        try {
            await db.query(
                'INSERT INTO attendance (studentid, date, status) VALUES (?, ?, ?)',
                [this.studentid, this.date, this.status]
            );
            await this.updateAttendancePercentage();
            return this;
        } catch (error) {
            throw error;
        }
    }

    async update() {
        try {
            await db.query(
                'UPDATE attendance SET status = ? WHERE studentid = ? AND date = ?',
                [this.status, this.studentid, this.date]
            );
            await this.updateAttendancePercentage();
            return this;
        } catch (error) {
            throw error;
        }
    }

    // Additional attendance-specific methods
    async updateAttendancePercentage() {
        try {
            const [result] = await db.query(`
                UPDATE attendance a
                SET attendance_percentage = (
                    SELECT (COUNT(CASE WHEN status = 'present' THEN 1 END) * 100.0 / COUNT(*))
                    FROM attendance
                    WHERE studentid = ? AND date <= ?
                )
                WHERE studentid = ? AND date = ?
            `, [this.studentid, this.date, this.studentid, this.date]);
            return result.affectedRows > 0;
        } catch (error) {
            throw error;
        }
    }

    static async getMonthlyReport(classId, month, year) {
        try {
            const [rows] = await db.query(`
                SELECT 
                    s.studentid,
                    s.name as student_name,
                    COUNT(*) as total_days,
                    COUNT(CASE WHEN a.status = 'present' THEN 1 END) as present_days,
                    COUNT(CASE WHEN a.status = 'absent' THEN 1 END) as absent_days,
                    (COUNT(CASE WHEN a.status = 'present' THEN 1 END) * 100.0 / COUNT(*)) as attendance_percentage
                FROM student s
                LEFT JOIN attendance a ON s.studentid = a.studentid
                WHERE s.classid = ?
                AND MONTH(a.date) = ?
                AND YEAR(a.date) = ?
                GROUP BY s.studentid, s.name
                ORDER BY s.name
            `, [classId, month, year]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getDailyReport(date) {
        try {
            const [rows] = await db.query(`
                SELECT 
                    c.classid,
                    COUNT(DISTINCT s.studentid) as total_students,
                    COUNT(CASE WHEN a.status = 'present' THEN 1 END) as present_students,
                    COUNT(CASE WHEN a.status = 'absent' THEN 1 END) as absent_students,
                    (COUNT(CASE WHEN a.status = 'present' THEN 1 END) * 100.0 / COUNT(DISTINCT s.studentid)) as attendance_percentage
                FROM class c
                LEFT JOIN student s ON c.classid = s.classid
                LEFT JOIN attendance a ON s.studentid = a.studentid AND a.date = ?
                GROUP BY c.classid
                ORDER BY c.classid
            `, [date]);
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Attendance; 