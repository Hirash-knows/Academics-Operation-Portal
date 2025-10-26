const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
    getAllClasses,
    getClassById,
    createClass,
    updateClass,
    deleteClass,
    getClassStudents,
    getClassSubjects,
    getClassTimetable,
    updateClassStudentCount
} = require('../controllers/classController');
const { isTeacher, isAuthenticated } = require('../middleware/auth');

// Validation middleware
const validateClass = [
    body('class_teacherid')
        .isInt()
        .withMessage('Please enter a valid teacher ID'),
    body('student_count')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Student count must be a non-negative integer')
];

// Protected routes - only teachers can modify
router.post('/', isTeacher, validateClass, createClass);
router.put('/:id', isTeacher, validateClass, updateClass);
router.delete('/:id', isTeacher, deleteClass);

// Protected routes - any authenticated user can view
router.get('/', isAuthenticated, getAllClasses);
router.get('/:id', isAuthenticated, getClassById);
router.get('/:id/students', isAuthenticated, getClassStudents);
router.get('/:id/subjects', isAuthenticated, getClassSubjects);
router.get('/:id/timetable', isAuthenticated, getClassTimetable);

// Protected route - only teachers can update student count
router.put('/:id/update-student-count', isTeacher, updateClassStudentCount);

module.exports = router; 