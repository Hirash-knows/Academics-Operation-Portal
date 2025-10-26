const express = require('express');
const router = express.Router();
const { body, query } = require('express-validator');
const timetableController = require('../controllers/timetableController');

// Validation middleware
const validateSchedule = [
    body('classid').isInt().withMessage('Class ID is required'),
    body('subjectid').isInt().withMessage('Subject ID is required'),
    body('teacherid').isInt().withMessage('Teacher ID is required'),
    body('day')
        .isIn(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'])
        .withMessage('Valid day is required'),
    body('starttime').matches(/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/)
        .withMessage('Start time must be in HH:MM:SS format'),
    body('endtime').matches(/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/)
        .withMessage('End time must be in HH:MM:SS format'),
    body('room').isString().notEmpty().withMessage('Room is required'),
    body('isactive').isBoolean().withMessage('Active status is required')
];

const validateBulkSchedules = [
    body('scheduleRecords.*.classid').isInt().withMessage('Class ID is required'),
    body('scheduleRecords.*.subjectid').isInt().withMessage('Subject ID is required'),
    body('scheduleRecords.*.teacherid').isInt().withMessage('Teacher ID is required'),
    body('scheduleRecords.*.day')
        .isIn(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'])
        .withMessage('Valid day is required'),
    body('scheduleRecords.*.starttime').matches(/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/)
        .withMessage('Start time must be in HH:MM:SS format'),
    body('scheduleRecords.*.endtime').matches(/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/)
        .withMessage('End time must be in HH:MM:SS format'),
    body('scheduleRecords.*.room').isString().notEmpty().withMessage('Room is required'),
    body('scheduleRecords.*.isactive').isBoolean().withMessage('Active status is required')
];

const validateFreeRoomsQuery = [
    query('day')
        .isIn(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'])
        .withMessage('Valid day is required'),
    query('startTime').matches(/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/)
        .withMessage('Start time must be in HH:MM:SS format'),
    query('endTime').matches(/^([01]\d|2[0-3]):([0-5]\d):([0-5]\d)$/)
        .withMessage('End time must be in HH:MM:SS format')
];

// Basic timetable routes
router.get('/', timetableController.getAllSchedules);
router.get('/class/:classId', timetableController.getClassSchedule);
router.get('/teacher/:teacherId', timetableController.getTeacherSchedule);
router.get('/room/:room', timetableController.getRoomSchedule);
router.post('/', validateSchedule, timetableController.addSchedule);
router.put('/:scheduleId', validateSchedule, timetableController.updateSchedule);
router.delete('/:scheduleId', timetableController.deleteSchedule);

// Bulk operations
router.post('/bulk', validateBulkSchedules, timetableController.addBulkSchedules);

// Reports and analysis
router.get('/workload/teacher/:teacherId', timetableController.getTeacherWorkload);
router.get('/utilization/room/:room', timetableController.getRoomUtilization);
router.get('/formatted/class/:classId', timetableController.getFormattedClassSchedule);
router.get('/rooms/free', validateFreeRoomsQuery, timetableController.getFreeRooms);

module.exports = router; 