const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const attendanceController = require('../controllers/attendanceController');

// Validation middleware
const validateAttendance = [
    body('studentid').isInt().withMessage('Student ID is required'),
    body('classid').isInt().withMessage('Class ID is required'),
    body('date').isDate().withMessage('Valid date is required'),
    body('classteacherid').isInt().withMessage('Class teacher ID is required'),
    body('status')
        .isIn(['present', 'absent'])
        .withMessage('Status must be either present or absent')
];

const validateBulkAttendance = [
    body('attendanceRecords.*.studentid').isInt().withMessage('Student ID is required'),
    body('attendanceRecords.*.classid').isInt().withMessage('Class ID is required'),
    body('attendanceRecords.*.date').isDate().withMessage('Valid date is required'),
    body('attendanceRecords.*.classteacherid').isInt().withMessage('Class teacher ID is required'),
    body('attendanceRecords.*.status')
        .isIn(['present', 'absent'])
        .withMessage('Status must be either present or absent')
];

// Basic attendance routes
router.get('/', attendanceController.getAllAttendance);
router.get('/student/:studentId', attendanceController.getStudentAttendance);
router.get('/class/:classId/:date', attendanceController.getClassAttendance);
router.post('/', validateAttendance, attendanceController.markAttendance);
router.put('/:studentId/:date', validateAttendance, attendanceController.updateAttendance);
router.delete('/:studentId/:date', attendanceController.deleteAttendance);

// Bulk attendance marking
router.post('/bulk', validateBulkAttendance, attendanceController.markBulkAttendance);

// Reports
router.get('/report/monthly/:classId/:month/:year', attendanceController.getMonthlyReport);
router.get('/report/daily/:date', attendanceController.getDailyReport);

module.exports = router; 