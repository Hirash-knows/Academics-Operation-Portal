const Class = require('../models/Class');
const { validationResult } = require('express-validator');

// Define all controller methods
const getAllClasses = async (req, res) => {
    try {
        const classes = await Class.findAll();
        res.json(classes);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching classes', error: error.message });
    }
};

const getClassById = async (req, res) => {
    try {
        const classData = await Class.findById(req.params.id);
        if (!classData) {
            return res.status(404).json({ message: 'Class not found' });
        }
        res.json(classData);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching class', error: error.message });
    }
};

const createClass = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const classData = new Class(req.body);
        await classData.save();
        res.status(201).json(classData);
    } catch (error) {
        res.status(500).json({ message: 'Error creating class', error: error.message });
    }
};

const updateClass = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const classData = await Class.findById(req.params.id);
        if (!classData) {
            return res.status(404).json({ message: 'Class not found' });
        }

        const updatedClass = new Class({
            ...classData,
            ...req.body,
            classid: req.params.id
        });

        await updatedClass.update();
        res.json(updatedClass);
    } catch (error) {
        res.status(500).json({ message: 'Error updating class', error: error.message });
    }
};

const deleteClass = async (req, res) => {
    try {
        const classData = await Class.findById(req.params.id);
        if (!classData) {
            return res.status(404).json({ message: 'Class not found' });
        }

        await Class.delete(req.params.id);
        res.json({ message: 'Class deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting class', error: error.message });
    }
};

const getClassStudents = async (req, res) => {
    try {
        const students = await Class.getStudents(req.params.id);
        res.json(students);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching class students', error: error.message });
    }
};

const getClassSubjects = async (req, res) => {
    try {
        const subjects = await Class.getSubjects(req.params.id);
        res.json(subjects);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching class subjects', error: error.message });
    }
};

const getClassTimetable = async (req, res) => {
    try {
        const timetable = await Class.getTimeTable(req.params.id);
        res.json(timetable);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching class timetable', error: error.message });
    }
};

const updateClassStudentCount = async (req, res) => {
    try {
        const success = await Class.updateStudentCount(req.params.id);
        if (!success) {
            return res.status(404).json({ message: 'Class not found' });
        }
        const updatedClass = await Class.findById(req.params.id);
        res.json(updatedClass);
    } catch (error) {
        res.status(500).json({ message: 'Error updating class student count', error: error.message });
    }
};

// Export all controller methods
module.exports = {
    getAllClasses,
    getClassById,
    createClass,
    updateClass,
    deleteClass,
    getClassStudents,
    getClassSubjects,
    getClassTimetable,
    updateClassStudentCount
}; 