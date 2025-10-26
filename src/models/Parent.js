const db = require('../config/database');

class Parent {
    constructor(data) {
        this.parentid = data.parentid;
        this.name = data.name;
        this.email = data.email;
        this.password = data.password; // Consider handling password hashing securely
        this.address = data.address;
        this.phoneno = data.phoneno;
    }

    static async findByEmail(email) {
        try {
            const [rows] = await db.query('SELECT * FROM parents WHERE email = ?', [email]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    static async findById(id) {
        try {
            const [rows] = await db.query('SELECT * FROM parents WHERE parentid = ?', [id]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    static async getChildren(parentid) {
        try {
            const [rows] = await db.query('SELECT studentid, name, classid FROM student WHERE parentid = ?', [parentid]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async hasChild(parentId, studentId) {
        try {
            const [rows] = await db.query('SELECT COUNT(*) AS count FROM student WHERE parentid = ? AND studentid = ?', [parentId, studentId]);
            return rows[0].count > 0;
        } catch (error) {
            throw error;
        }
    }

    // Add other necessary methods (e.g., getProfile) as needed
}

module.exports = Parent; 