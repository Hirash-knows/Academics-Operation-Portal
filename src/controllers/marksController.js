const Marks = require('../models/Marks');
const { validationResult } = require('express-validator');
const Teacher = require('../models/Teacher');

exports.getAllMarks = async (req, res) => {
    try {
        const marks = await Marks.findAll();
        res.json(marks);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching marks', error: error.message });
    }
};

exports.getStudentMarks = async (req, res) => {
    try {
        const marks = await Marks.findByStudent(req.params.studentId);
        res.json(marks);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching student marks', error: error.message });
    }
};

exports.getSubjectMarks = async (req, res) => {
    try {
        const marks = await Marks.findBySubject(req.params.subjectId);
        res.json(marks);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching subject marks', error: error.message });
    }
};

exports.getExamTypeMarks = async (req, res) => {
    try {
        const { examType, classId } = req.params;
        const marks = await Marks.findByExamType(examType, classId);
        res.json(marks);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching exam marks', error: error.message });
    }
};

exports.addMarks = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const marks = new Marks(req.body);
        await marks.save();
        res.status(201).json(marks);
    } catch (error) {
        res.status(500).json({ message: 'Error adding marks', error: error.message });
    }
};

exports.updateMarks = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { studentId, subjectId, examType } = req.params;
        const marks = new Marks({
            ...req.body,
            studentid: studentId,
            subjectid: subjectId,
            examtype: examType
        });

        await marks.update();
        res.json(marks);
    } catch (error) {
        res.status(500).json({ message: 'Error updating marks', error: error.message });
    }
};

exports.deleteMarks = async (req, res) => {
    try {
        const { studentId, subjectId, examType } = req.params;
        await Marks.delete(studentId, subjectId, examType);
        res.json({ message: 'Marks deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting marks', error: error.message });
    }
};

// Additional marks-specific controller methods
exports.getStudentReport = async (req, res) => {
    try {
        const report = await Marks.getStudentReport(req.params.studentId);
        res.json(report);
    } catch (error) {
        res.status(500).json({ message: 'Error generating student report', error: error.message });
    }
};

exports.getClassReport = async (req, res) => {
    try {
        const { classId, examType } = req.params;
        const report = await Marks.getClassReport(classId, examType);
        res.json(report);
    } catch (error) {
        res.status(500).json({ message: 'Error generating class report', error: error.message });
    }
};

exports.getSubjectToppers = async (req, res) => {
    try {
        const { subjectId, examType } = req.params;
        const limit = req.query.limit ? parseInt(req.query.limit) : 5;
        const toppers = await Marks.getSubjectToppers(subjectId, examType, limit);
        res.json(toppers);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching subject toppers', error: error.message });
    }
};

// Bulk marks entry
exports.addBulkMarks = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { marksRecords, subjectId } = req.body;
        const teacherId = req.user.userid;

        // Check if teacher teaches this subject
        const teacherSubjects = await Teacher.getSubjects(teacherId);
        const isAuthorized = teacherSubjects.some(subject => subject.subject_id === parseInt(subjectId));

        if (!isAuthorized) {
            return res.status(403).json({ 
                message: 'Not authorized to add marks for this subject',
                details: `Teacher ${teacherId} does not teach subject ${subjectId}`
            });
        }

        const savedRecords = [];
        for (const record of marksRecords) {
            const marks = new Marks(record);
            await marks.save();
            savedRecords.push(marks);
        }

        res.status(201).json(savedRecords);
    } catch (error) {
        res.status(500).json({ message: 'Error adding bulk marks', error: error.message });
    }
}; 