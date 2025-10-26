const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { isStudent, isTeacher } = require('../middleware/auth');

// Login routes
router.post('/student/login', authController.studentLogin);
router.post('/teacher/login', authController.teacherLogin);
router.post('/parent/login', authController.parentLogin);

// Logout routes
router.post('/student/logout', isStudent, authController.studentLogout);
router.post('/teacher/logout', isTeacher, authController.teacherLogout);

module.exports = router; 