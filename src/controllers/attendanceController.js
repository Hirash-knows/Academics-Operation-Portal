const Attendance = require('../models/Attendance');
const { validationResult } = require('express-validator');

exports.getAllAttendance = async (req, res) => {
    try {
        const attendance = await Attendance.findAll();
        res.json(attendance);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching attendance records', error: error.message });
    }
};

exports.getStudentAttendance = async (req, res) => {
    try {
        const attendance = await Attendance.findByStudent(req.params.studentId);
        res.json(attendance);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching student attendance', error: error.message });
    }
};

exports.getClassAttendance = async (req, res) => {
    try {
        const { classId, date } = req.params;
        const attendance = await Attendance.findByClass(classId, date);
        res.json(attendance);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching class attendance', error: error.message });
    }
};

exports.markAttendance = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const attendance = new Attendance(req.body);
        await attendance.save();
        res.status(201).json(attendance);
    } catch (error) {
        res.status(500).json({ message: 'Error marking attendance', error: error.message });
    }
};

exports.updateAttendance = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { studentId, date } = req.params;
        const attendance = new Attendance({
            ...req.body,
            studentid: studentId,
            date: date
        });

        await attendance.update();
        res.json(attendance);
    } catch (error) {
        res.status(500).json({ message: 'Error updating attendance', error: error.message });
    }
};

exports.deleteAttendance = async (req, res) => {
    try {
        const { studentId, date } = req.params;
        await Attendance.delete(studentId, date);
        res.json({ message: 'Attendance record deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting attendance record', error: error.message });
    }
};

// Additional attendance-specific controller methods
exports.getMonthlyReport = async (req, res) => {
    try {
        const { classId, month, year } = req.params;
        const report = await Attendance.getMonthlyReport(classId, month, year);
        res.json(report);
    } catch (error) {
        res.status(500).json({ message: 'Error generating monthly attendance report', error: error.message });
    }
};

exports.getDailyReport = async (req, res) => {
    try {
        const { date } = req.params;
        const report = await Attendance.getDailyReport(date);
        res.json(report);
    } catch (error) {
        res.status(500).json({ message: 'Error generating daily attendance report', error: error.message });
    }
};

// Bulk attendance marking
exports.markBulkAttendance = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { attendanceRecords } = req.body;
        const savedRecords = [];

        for (const record of attendanceRecords) {
            const attendance = new Attendance(record);
            await attendance.save();
            savedRecords.push(attendance);
        }

        res.status(201).json(savedRecords);
    } catch (error) {
        res.status(500).json({ message: 'Error marking bulk attendance', error: error.message });
    }
}; 