const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { isStudent } = require('../middleware/auth');

// All routes require student authentication
router.use(isStudent);

// Student profile routes
router.get('/profile', studentController.getProfile);

// Student attendance routes
router.get('/attendance', studentController.getAttendance);

// Student marks routes
router.get('/marks', studentController.getMarks);

// Student timetable routes
router.get('/timetable', studentController.getTimetable);

module.exports = router; 