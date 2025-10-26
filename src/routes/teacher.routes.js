const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacherController');
const { isTeacher } = require('../middleware/auth');
const { body } = require('express-validator');

// All routes require teacher authentication
router.use(isTeacher);

// Teacher profile routes
router.get('/profile', teacherController.getProfile);

// Teacher subject routes
router.get('/subjects', teacherController.getSubjects);

// Teacher timetable routes
router.get('/timetable', teacherController.getTimetable);

// Class routes
router.get('/class/:classId/students', teacherController.getStudentsByClass);

// Attendance routes (updated to be class-based)
router.post('/class/:classId/attendance', teacherController.markAttendance);
router.get('/class/:classId/attendance', teacherController.getAttendance);

// Subject-specific routes (for marks/grades)
router.post('/subject/:subjectId/marks', teacherController.markStudentMarks);
router.get('/subject/:subjectId/marks', teacherController.getStudentMarks);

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

// MARKS MANAGEMENT FOR TEACHERS
router.get('/marks', teacherController.getAllMarks);
router.get('/marks/student/:studentId', teacherController.getStudentMarks);
router.get('/marks/subject/:subjectId', teacherController.getSubjectMarks);
router.get('/marks/exam/:examType/class/:classId', teacherController.getExamTypeMarks);
router.post('/marks', validateMarks, teacherController.addMarks);
router.put('/marks/:studentId/:subjectId/:examType', validateMarks, teacherController.updateMarks);
router.delete('/marks/:studentId/:subjectId/:examType', teacherController.deleteMarks);
router.post('/marks/bulk', validateBulkMarks, teacherController.addBulkMarks);
router.get('/marks/report/student/:studentId', teacherController.getStudentReport);
router.get('/marks/report/class/:classId/:examType', teacherController.getClassReport);
router.get('/marks/toppers/:subjectId/:examType', teacherController.getSubjectToppers);

module.exports = router; 