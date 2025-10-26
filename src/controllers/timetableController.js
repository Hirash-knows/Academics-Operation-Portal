const Timetable = require('../models/Timetable');
const { validationResult } = require('express-validator');

exports.getAllSchedules = async (req, res) => {
    try {
        const schedules = await Timetable.findAll();
        res.json(schedules);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching schedules', error: error.message });
    }
};

exports.getClassSchedule = async (req, res) => {
    try {
        const schedules = await Timetable.findByClass(req.params.classId);
        if (!schedules || schedules.length === 0) {
            return res.status(200).json([]);
        }
        res.json(schedules);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching class schedule', error: error.message });
    }
};

exports.getTeacherSchedule = async (req, res) => {
    try {
        const schedules = await Timetable.findByTeacher(req.params.teacherId);
        res.json(schedules);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching teacher schedule', error: error.message });
    }
};

exports.getRoomSchedule = async (req, res) => {
    try {
        const schedules = await Timetable.findByRoom(req.params.room);
        res.json(schedules);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching room schedule', error: error.message });
    }
};

exports.addSchedule = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const schedule = new Timetable(req.body);
        await schedule.save();
        res.status(201).json(schedule);
    } catch (error) {
        if (error.message === 'Schedule conflict detected') {
            return res.status(409).json({ message: 'Schedule conflict detected', error: error.message });
        }
        res.status(500).json({ message: 'Error adding schedule', error: error.message });
    }
};

exports.updateSchedule = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const schedule = new Timetable({
            ...req.body,
            scheduleid: req.params.scheduleId
        });

        await schedule.update();
        res.json(schedule);
    } catch (error) {
        if (error.message === 'Schedule conflict detected') {
            return res.status(409).json({ message: 'Schedule conflict detected', error: error.message });
        }
        res.status(500).json({ message: 'Error updating schedule', error: error.message });
    }
};

exports.deleteSchedule = async (req, res) => {
    try {
        await Timetable.delete(req.params.scheduleId);
        res.json({ message: 'Schedule deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting schedule', error: error.message });
    }
};

// Additional timetable-specific controller methods
exports.getTeacherWorkload = async (req, res) => {
    try {
        const workload = await Timetable.getTeacherWorkload(req.params.teacherId);
        if (!workload) {
            return res.status(404).json({ message: 'No schedule found for teacher' });
        }
        res.json(workload);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching teacher workload', error: error.message });
    }
};

exports.getRoomUtilization = async (req, res) => {
    try {
        const utilization = await Timetable.getRoomUtilization(req.params.room);
        if (!utilization) {
            return res.status(404).json({ message: 'No schedule found for room' });
        }
        res.json(utilization);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching room utilization', error: error.message });
    }
};

exports.getFormattedClassSchedule = async (req, res) => {
    try {
        const schedule = await Timetable.getClassSchedule(req.params.classId);
        if (!schedule || schedule.length === 0) {
            return res.status(200).json([]);
        }
        res.json(schedule);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching formatted class schedule', error: error.message });
    }
};

exports.getFreeRooms = async (req, res) => {
    try {
        const { day, startTime, endTime } = req.query;
        const rooms = await Timetable.getFreeRooms(day, startTime, endTime);
        res.json(rooms);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching free rooms', error: error.message });
    }
};

// Bulk schedule creation
exports.addBulkSchedules = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { scheduleRecords } = req.body;
        const savedRecords = [];
        const conflicts = [];

        for (const record of scheduleRecords) {
            try {
                const schedule = new Timetable(record);
                await schedule.save();
                savedRecords.push(schedule);
            } catch (error) {
                if (error.message === 'Schedule conflict detected') {
                    conflicts.push({
                        record,
                        error: 'Schedule conflict detected'
                    });
                } else {
                    throw error;
                }
            }
        }

        res.status(201).json({
            saved: savedRecords,
            conflicts: conflicts
        });
    } catch (error) {
        res.status(500).json({ message: 'Error adding bulk schedules', error: error.message });
    }
}; 