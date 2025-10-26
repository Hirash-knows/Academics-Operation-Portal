const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const subjectController = require('../controllers/subjectController');

// Validation middleware
const validateSubject = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Subject name is required'),
    body('classid')
        .isInt()
        .withMessage('Please enter a valid class ID'),
    body('teacherid')
        .isInt()
        .withMessage('Please enter a valid teacher ID')
];

// Basic CRUD routes
router.get('/', subjectController.getAllSubjects);
router.get('/:id', subjectController.getSubjectById);
router.post('/', validateSubject, subjectController.createSubject);
router.put('/:id', validateSubject, subjectController.updateSubject);
router.delete('/:id', subjectController.deleteSubject);

// Additional subject-specific routes
router.get('/class/:classId', subjectController.getSubjectsByClass);
router.get('/teacher/:teacherId', subjectController.getSubjectsByTeacher);
router.get('/:id/marks', subjectController.getSubjectMarks);
router.get('/:id/timetable', subjectController.getSubjectTimetable);

module.exports = router; 