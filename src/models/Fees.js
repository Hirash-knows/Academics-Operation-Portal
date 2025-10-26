const db = require('../config/database');

class Fees {
    constructor(data) {
        this.feeid = data.feeid;
        this.studentid = data.studentid;
        this.classid = data.classid;
        this.feetype = data.feetype;
        this.amount = data.amount;
        this.duedate = data.duedate;
        this.status = data.status;
        this.paymentdate = data.paymentdate;
        this.paymentmethod = data.paymentmethod;
        this.transactionid = data.transactionid;
        this.remarks = data.remarks;
    }

    static async findAll() {
        try {
            const [rows] = await db.query(`
                SELECT f.*,
                       s.name as student_name,
                       c.name as class_name
                FROM fees f
                JOIN student s ON f.studentid = s.studentid
                JOIN class c ON f.classid = c.classid
                ORDER BY f.duedate DESC, s.name
            `);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async findByStudent(studentId) {
        try {
            const [rows] = await db.query(`
                SELECT f.*,
                       s.name as student_name,
                       c.name as class_name
                FROM fees f
                JOIN student s ON f.studentid = s.studentid
                JOIN class c ON f.classid = c.classid
                WHERE f.studentid = ?
                ORDER BY f.duedate DESC
            `, [studentId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async findByClass(classId) {
        try {
            const [rows] = await db.query(`
                SELECT f.*,
                       s.name as student_name,
                       c.name as class_name
                FROM fees f
                JOIN student s ON f.studentid = s.studentid
                JOIN class c ON f.classid = c.classid
                WHERE f.classid = ?
                ORDER BY f.duedate DESC, s.name
            `, [classId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async findByStatus(status) {
        try {
            const [rows] = await db.query(`
                SELECT f.*,
                       s.name as student_name,
                       c.name as class_name
                FROM fees f
                JOIN student s ON f.studentid = s.studentid
                JOIN class c ON f.classid = c.classid
                WHERE f.status = ?
                ORDER BY f.duedate DESC, s.name
            `, [status]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async save() {
        try {
            const [result] = await db.query(
                'INSERT INTO fees (studentid, classid, feetype, amount, duedate, status, paymentdate, paymentmethod, transactionid, remarks) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [this.studentid, this.classid, this.feetype, this.amount, this.duedate, this.status, this.paymentdate, this.paymentmethod, this.transactionid, this.remarks]
            );
            this.feeid = result.insertId;
            return this;
        } catch (error) {
            throw error;
        }
    }

    async update() {
        try {
            await db.query(
                'UPDATE fees SET status = ?, paymentdate = ?, paymentmethod = ?, transactionid = ?, remarks = ? WHERE feeid = ?',
                [this.status, this.paymentdate, this.paymentmethod, this.transactionid, this.remarks, this.feeid]
            );
            return this;
        } catch (error) {
            throw error;
        }
    }

    static async delete(feeId) {
        try {
            await db.query('DELETE FROM fees WHERE feeid = ?', [feeId]);
            return true;
        } catch (error) {
            throw error;
        }
    }

    // Additional fees-specific methods
    static async getOverdueFees() {
        try {
            const [rows] = await db.query(`
                SELECT f.*,
                       s.name as student_name,
                       c.name as class_name,
                       DATEDIFF(CURRENT_DATE, f.duedate) as days_overdue
                FROM fees f
                JOIN student s ON f.studentid = s.studentid
                JOIN class c ON f.classid = c.classid
                WHERE f.status = 'pending' AND f.duedate < CURRENT_DATE
                ORDER BY f.duedate
            `);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getStudentBalance(studentId) {
        try {
            const [rows] = await db.query(`
                SELECT 
                    s.name as student_name,
                    c.name as class_name,
                    SUM(CASE WHEN f.status = 'pending' THEN f.amount ELSE 0 END) as pending_amount,
                    SUM(CASE WHEN f.status = 'paid' THEN f.amount ELSE 0 END) as paid_amount,
                    SUM(f.amount) as total_amount
                FROM fees f
                JOIN student s ON f.studentid = s.studentid
                JOIN class c ON f.classid = c.classid
                WHERE f.studentid = ?
                GROUP BY s.studentid, s.name, c.name
            `, [studentId]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    static async getClassFeesSummary(classId) {
        try {
            const [rows] = await db.query(`
                SELECT 
                    c.name as class_name,
                    COUNT(DISTINCT f.studentid) as total_students,
                    SUM(CASE WHEN f.status = 'pending' THEN f.amount ELSE 0 END) as total_pending,
                    SUM(CASE WHEN f.status = 'paid' THEN f.amount ELSE 0 END) as total_collected,
                    SUM(f.amount) as total_amount,
                    COUNT(CASE WHEN f.status = 'pending' AND f.duedate < CURRENT_DATE THEN 1 END) as overdue_payments
                FROM fees f
                JOIN class c ON f.classid = c.classid
                WHERE f.classid = ?
                GROUP BY c.classid, c.name
            `, [classId]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    static async getMonthlyCollection(year, month) {
        try {
            const [rows] = await db.query(`
                SELECT 
                    DATE_FORMAT(f.paymentdate, '%Y-%m-%d') as collection_date,
                    COUNT(f.feeid) as transactions,
                    SUM(f.amount) as total_amount,
                    GROUP_CONCAT(DISTINCT f.paymentmethod) as payment_methods
                FROM fees f
                WHERE f.status = 'paid'
                AND YEAR(f.paymentdate) = ?
                AND MONTH(f.paymentdate) = ?
                GROUP BY DATE_FORMAT(f.paymentdate, '%Y-%m-%d')
                ORDER BY collection_date
            `, [year, month]);
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Fees; 