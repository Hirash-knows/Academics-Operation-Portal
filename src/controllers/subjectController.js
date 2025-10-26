const Subject = require('../models/Subject');
const { validationResult } = require('express-validator');

exports.getAllSubjects = async (req, res) => {
    try {
        const subjects = await Subject.findAll();
        res.json(subjects);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching subjects', error: error.message });
    }
};

exports.getSubjectById = async (req, res) => {
    try {
        const subject = await Subject.findById(req.params.id);
        if (!subject) {
            return res.status(404).json({ message: 'Subject not found' });
        }
        res.json(subject);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching subject', error: error.message });
    }
};

exports.createSubject = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const subject = new Subject(req.body);
        await subject.save();
        res.status(201).json(subject);
    } catch (error) {
        res.status(500).json({ message: 'Error creating subject', error: error.message });
    }
};

exports.updateSubject = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const subject = await Subject.findById(req.params.id);
        if (!subject) {
            return res.status(404).json({ message: 'Subject not found' });
        }

        const updatedSubject = new Subject({
            ...subject,
            ...req.body,
            subject_id: req.params.id
        });

        await updatedSubject.update();
        res.json(updatedSubject);
    } catch (error) {
        res.status(500).json({ message: 'Error updating subject', error: error.message });
    }
};

exports.deleteSubject = async (req, res) => {
    try {
        const subject = await Subject.findById(req.params.id);
        if (!subject) {
            return res.status(404).json({ message: 'Subject not found' });
        }

        await Subject.delete(req.params.id);
        res.json({ message: 'Subject deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting subject', error: error.message });
    }
};

// Additional subject-specific controller methods
exports.getSubjectsByClass = async (req, res) => {
    try {
        const subjects = await Subject.findByClass(req.params.classId);
        res.json(subjects);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching subjects by class', error: error.message });
    }
};

exports.getSubjectsByTeacher = async (req, res) => {
    try {
        const subjects = await Subject.findByTeacher(req.params.teacherId);
        res.json(subjects);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching subjects by teacher', error: error.message });
    }
};

exports.getSubjectMarks = async (req, res) => {
    try {
        const marks = await Subject.getStudentMarks(req.params.id);
        res.json(marks);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching subject marks', error: error.message });
    }
};

exports.getSubjectTimetable = async (req, res) => {
    try {
        const timetable = await Subject.getTimetable(req.params.id);
        res.json(timetable);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching subject timetable', error: error.message });
    }
}; 