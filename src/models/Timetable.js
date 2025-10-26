const db = require('../config/database');

class Timetable {
    constructor(data) {
        this.scheduleid = data.scheduleid;
        this.classid = data.classid;
        this.subjectid = data.subjectid;
        this.teacherid = data.teacherid;
        this.dayofweek = data.dayofweek;
        this.starttime = data.starttime;
        this.endtime = data.endtime;
        this.room = data.room;
        this.isactive = data.isactive;
    }

    static async findAll() {
        try {
            const [rows] = await db.query(`
                SELECT t.*,
                       c.name as class_name,
                       s.name as subject_name,
                       tc.name as teacher_name
                FROM timetable t
                JOIN class c ON t.classid = c.classid
                JOIN subjects s ON t.subjectid = s.subject_id
                JOIN teacher tc ON t.teacherid = tc.tid
                ORDER BY t.dayofweek, t.starttime
            `);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async findByClass(classId) {
        try {
            const [rows] = await db.query(`
                SELECT t.*,
                       c.name as class_name,
                       s.name as subject_name,
                       tc.name as teacher_name
                FROM timetable t
                JOIN class c ON t.classid = c.classid
                JOIN subjects s ON t.subjectid = s.subject_id
                JOIN teacher tc ON t.teacherid = tc.tid
                WHERE t.classid = ?
                ORDER BY t.dayofweek, t.starttime
            `, [classId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async findByTeacher(teacherId) {
        try {
            const [rows] = await db.query(`
                SELECT t.*,
                       c.name as class_name,
                       s.name as subject_name,
                       tc.name as teacher_name
                FROM timetable t
                JOIN class c ON t.classid = c.classid
                JOIN subjects s ON t.subjectid = s.subject_id
                JOIN teacher tc ON t.teacherid = tc.tid
                WHERE t.teacherid = ?
                ORDER BY t.dayofweek, t.starttime
            `, [teacherId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async findByRoom(room) {
        try {
            const [rows] = await db.query(`
                SELECT t.*,
                       c.name as class_name,
                       s.name as subject_name,
                       tc.name as teacher_name
                FROM timetable t
                JOIN class c ON t.classid = c.classid
                JOIN subjects s ON t.subjectid = s.subject_id
                JOIN teacher tc ON t.teacherid = tc.tid
                WHERE t.room = ?
                ORDER BY t.dayofweek, t.starttime
            `, [room]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    async save() {
        try {
            // Check for schedule conflicts
            const hasConflict = await this.checkScheduleConflict();
            if (hasConflict) {
                throw new Error('Schedule conflict detected');
            }

            const [result] = await db.query(
                'INSERT INTO timetable (classid, subjectid, teacherid, day, starttime, endtime, room, isactive) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                [this.classid, this.subjectid, this.teacherid, this.dayofweek, this.starttime, this.endtime, this.room, this.isactive]
            );
            this.scheduleid = result.insertId;
            return this;
        } catch (error) {
            throw error;
        }
    }

    async update() {
        try {
            // Check for schedule conflicts
            const hasConflict = await this.checkScheduleConflict();
            if (hasConflict) {
                throw new Error('Schedule conflict detected');
            }

            await db.query(
                'UPDATE timetable SET classid = ?, subjectid = ?, teacherid = ?, day = ?, starttime = ?, endtime = ?, room = ?, isactive = ? WHERE scheduleid = ?',
                [this.classid, this.subjectid, this.teacherid, this.dayofweek, this.starttime, this.endtime, this.room, this.isactive, this.scheduleid]
            );
            return this;
        } catch (error) {
            throw error;
        }
    }

    static async delete(scheduleId) {
        try {
            await db.query('DELETE FROM timetable WHERE scheduleid = ?', [scheduleId]);
            return true;
        } catch (error) {
            throw error;
        }
    }

    // Additional timetable-specific methods
    async checkScheduleConflict() {
        try {
            const [conflicts] = await db.query(`
                SELECT COUNT(*) as conflict_count
                FROM timetable
                WHERE day = ?
                AND ((starttime BETWEEN ? AND ?) OR (endtime BETWEEN ? AND ?))
                AND (room = ? OR teacherid = ? OR classid = ?)
                AND scheduleid != ?
                AND isactive = 1
            `, [
                this.dayofweek,
                this.starttime, this.endtime,
                this.starttime, this.endtime,
                this.room, this.teacherid, this.classid,
                this.scheduleid || 0
            ]);
            return conflicts[0].conflict_count > 0;
        } catch (error) {
            throw error;
        }
    }

    static async getTeacherWorkload(teacherId) {
        try {
            const [rows] = await db.query(`
                SELECT 
                    tc.name as teacher_name,
                    COUNT(DISTINCT t.dayofweek) as working_days,
                    COUNT(*) as total_periods,
                    SEC_TO_TIME(SUM(TIME_TO_SEC(TIMEDIFF(t.endtime, t.starttime)))) as total_hours,
                    COUNT(DISTINCT t.subjectid) as unique_subjects,
                    COUNT(DISTINCT t.classid) as unique_classes
                FROM timetable t
                JOIN teacher tc ON t.teacherid = tc.tid
                WHERE t.teacherid = ? AND t.isactive = 1
                GROUP BY tc.tid, tc.name
            `, [teacherId]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    static async getRoomUtilization(room) {
        try {
            const [rows] = await db.query(`
                SELECT 
                    t.room,
                    COUNT(DISTINCT t.dayofweek) as days_used,
                    COUNT(*) as total_periods,
                    SEC_TO_TIME(SUM(TIME_TO_SEC(TIMEDIFF(t.endtime, t.starttime)))) as total_hours,
                    COUNT(DISTINCT t.classid) as different_classes,
                    COUNT(DISTINCT t.subjectid) as different_subjects
                FROM timetable t
                WHERE t.room = ? AND t.isactive = 1
                GROUP BY t.room
            `, [room]);
            return rows[0];
        } catch (error) {
            throw error;
        }
    }

    static async getClassSchedule(classId) {
        try {
            const [rows] = await db.query(`
                SELECT 
                    t.dayofweek,
                    t.starttime,
                    t.endtime,
                    t.room,
                    s.name as subject_name,
                    tc.name as teacher_name
                FROM timetable t
                JOIN subjects s ON t.subjectid = s.subject_id
                JOIN teacher tc ON t.teacherid = tc.tid
                WHERE t.classid = ? AND t.isactive = 1
                ORDER BY 
                    CASE t.dayofweek
                        WHEN 'Monday' THEN 1
                        WHEN 'Tuesday' THEN 2
                        WHEN 'Wednesday' THEN 3
                        WHEN 'Thursday' THEN 4
                        WHEN 'Friday' THEN 5
                        WHEN 'Saturday' THEN 6
                        WHEN 'Sunday' THEN 7
                    END,
                    t.starttime
            `, [classId]);
            return rows;
        } catch (error) {
            throw error;
        }
    }

    static async getFreeRooms(day, startTime, endTime) {
        try {
            const [rows] = await db.query(`
                SELECT DISTINCT r.room_number
                FROM rooms r
                WHERE r.room_number NOT IN (
                    SELECT t.room
                    FROM timetable t
                    WHERE t.day = ?
                    AND t.isactive = 1
                    AND ((t.starttime BETWEEN ? AND ?) OR (t.endtime BETWEEN ? AND ?))
                )
            `, [day, startTime, endTime, startTime, endTime]);
            return rows;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = Timetable; 