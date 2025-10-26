const express = require('express');
const router = express.Router();
const parentController = require('../controllers/parentController');
const auth = require('../middleware/auth'); // Assuming you have an auth middleware

// Protect parent routes
router.use(auth.isParent); // Apply isParent authentication middleware to all parent routes below

// GET parent profile and children
router.get('/profile', parentController.getParentProfile);

// Routes for fetching specific child's data
router.get('/children/:studentId/profile', parentController.getChildProfile);
router.get('/children/:studentId/attendance', parentController.getChildAttendance);
router.get('/children/:studentId/marks', parentController.getChildMarks);
router.get('/children/:studentId/timetable', parentController.getChildTimetable);
router.get('/children/:studentId/documents', parentController.getChildDocuments);

// Add other parent-specific routes here

module.exports = router; 