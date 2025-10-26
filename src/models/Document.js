const db = require('../config/database');

class Document {
    static async upload({ uploader_id, uploader_role, classid, filename, originalname, mimetype, size }) {
        const [result] = await db.query(
            'INSERT INTO documents (uploader_id, uploader_role, classid, filename, originalname, mimetype, size, uploadedAt) VALUES (?, ?, ?, ?, ?, ?, ?, NOW())',
            [uploader_id, uploader_role, classid, filename, originalname, mimetype, size]
        );
        return { id: result.insertId, uploader_id, uploader_role, classid, filename, originalname, mimetype, size, uploadedAt: new Date() };
    }

    static async getAll({ classid = null } = {}) {
        let query = 'SELECT * FROM documents';
        let params = [];
        if (classid) {
            query += ' WHERE classid = ?';
            params.push(classid);
        }
        query += ' ORDER BY uploadedAt DESC';
        const [rows] = await db.query(query, params);
        return rows;
    }

    static async getById(id) {
        const [rows] = await db.query('SELECT * FROM documents WHERE id = ?', [id]);
        return rows[0];
    }

    static async delete(id) {
        await db.query('DELETE FROM documents WHERE id = ?', [id]);
    }
}

module.exports = Document; 