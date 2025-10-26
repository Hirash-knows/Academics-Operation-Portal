const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const marksController = require('../controllers/marksController');
const { isTeacher, isAuthenticated } = require('../middleware/auth');

// Validation middleware
const validateMarks = [
    body('studentid').isInt().withMessage('Student ID is required'),
    body('subjectid').isInt().withMessage('Subject ID is required'),
    body('examtype')
        .isIn(['midterm', 'final', 'quiz', 'assignment', 'practical'])
        .withMessage('Valid exam type is required'),
    body('marks').isFloat({ min: 0 }).withMessage('Valid marks are required'),
    body('totalmarks').isFloat({ min: 0 }).withMessage('Valid total marks are required')
];

const validateBulkMarks = [
    body('marksRecords.*.studentid').isInt().withMessage('Student ID is required'),
    body('marksRecords.*.subjectid').isInt().withMessage('Subject ID is required'),
    body('marksRecords.*.examtype')
        .isIn(['midterm', 'final', 'quiz', 'assignment', 'practical'])
        .withMessage('Valid exam type is required'),
    body('marksRecords.*.marks').isFloat({ min: 0 }).withMessage('Valid marks are required'),
    body('marksRecords.*.totalmarks').isFloat({ min: 0 }).withMessage('Valid total marks are required')
];

// Protected routes - only teachers can modify marks
router.post('/', isTeacher, validateMarks, marksController.addMarks);
router.put('/:id', isTeacher, validateMarks, marksController.updateMarks);
router.delete('/:id', isTeacher, marksController.deleteMarks);
router.post('/bulk', isTeacher, validateBulkMarks, marksController.addBulkMarks);

// Protected routes - any authenticated user can view marks
router.get('/', isAuthenticated, marksController.getAllMarks);
router.get('/:id', isAuthenticated, marksController.getMarksById);
router.get('/student/:studentId', isAuthenticated, marksController.getStudentMarks);
router.get('/subject/:subjectId', isAuthenticated, marksController.getSubjectMarks);

// Reports and analysis
router.get('/report/student/:studentId', marksController.getStudentReport);
router.get('/report/class/:classId/:examType', marksController.getClassReport);
router.get('/toppers/:subjectId/:examType', marksController.getSubjectToppers);

module.exports = router; 