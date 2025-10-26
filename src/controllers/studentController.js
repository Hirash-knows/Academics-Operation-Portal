const Student = require('../models/Student');

exports.getProfile = async (req, res) => {
    try {
        const profile = await Student.getProfile(req.user.userid);
        if (!profile) {
            return res.status(404).json({ message: 'Student profile not found' });
        }
        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching student profile', error: error.message });
    }
};

exports.getAttendance = async (req, res) => {
    try {
        const attendance = await Student.getAttendance(req.user.userid);
        res.json(attendance);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching attendance', error: error.message });
    }
};

exports.getMarks = async (req, res) => {
    try {
        const marks = await Student.getMarks(req.user.userid);
        res.json(marks);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching marks', error: error.message });
    }
};

exports.getTimetable = async (req, res) => {
    try {
        const timetable = await Student.getTimetable(req.user.userid);
        res.json(timetable);
    } catch (error) {
        console.error('Error in getTimetable:', error);
        res.status(500).json({ message: 'Error fetching timetable', error: error.message });
    }
}; 