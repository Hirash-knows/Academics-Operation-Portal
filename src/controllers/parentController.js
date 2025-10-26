const Parent = require('../models/Parent');
const Student = require('../models/Student'); // May need student model to fetch child details
const Document = require('../models/Document'); // Import Document model
// Import other models as needed for child data (e.g., Attendance, Marks, Timetable, Document)
// const Attendance = require('../models/Attendance');
// const Marks = require('../models/Marks');
// const Timetable = require('../models/Timetable');
// const Document = require('../models/Document');

exports.getParentProfile = async (req, res) => {
    try {
        // Assuming parentid is available in req.user after authentication
        const parentId = req.user.userid; 
        const parentProfile = await Parent.findById(parentId); // Use findById with parentId

        if (!parentProfile) {
            return res.status(404).json({ message: 'Parent profile not found' });
        }

        // Fetch children associated with this parent
        const children = await Parent.getChildren(parentProfile.parentid);

        res.json({ parentProfile, children });
    } catch (error) {
        console.error('Error fetching parent profile:', error);
        res.status(500).json({ message: 'Error fetching parent profile', error: error.message });
    }
};

// Helper function to check parent-child relationship
const authorizeParentChild = async (parentId, studentId, res) => {
    const isAuthorized = await Parent.hasChild(parentId, studentId);
    if (!isAuthorized) {
        res.status(403).json({ message: 'Unauthorized: This student is not associated with your account.' });
        return false; // Indicate authorization failed
    }
    return true; // Indicate authorization succeeded
};

exports.getChildProfile = async (req, res) => {
    try {
        const parentId = req.user.userid;
        const studentId = req.params.studentId;

        if (!await authorizeParentChild(parentId, studentId, res)) return; // Check authorization

        const studentProfile = await Student.getProfile(studentId);

        if (!studentProfile) {
            return res.status(404).json({ message: 'Student profile not found' });
        }

        res.json({ studentProfile });

    } catch (error) {
        console.error('Error fetching child profile:', error);
        res.status(500).json({ message: 'Error fetching child profile', error: error.message });
    }
};

exports.getChildAttendance = async (req, res) => {
    try {
        const parentId = req.user.userid;
        const studentId = req.params.studentId;

        if (!await authorizeParentChild(parentId, studentId, res)) return; // Check authorization

        const attendanceData = await Student.getAttendance(studentId);
        res.json({ attendanceData });

    } catch (error) {
        console.error('Error fetching child attendance:', error);
        res.status(500).json({ message: 'Error fetching child attendance', error: error.message });
    }
};

exports.getChildMarks = async (req, res) => {
    try {
        const parentId = req.user.userid;
        const studentId = req.params.studentId;

        if (!await authorizeParentChild(parentId, studentId, res)) return; // Check authorization

        const marksData = await Student.getMarks(studentId);
        res.json({ marksData });

    } catch (error) {
        console.error('Error fetching child marks:', error);
        res.status(500).json({ message: 'Error fetching child marks', error: error.message });
    }
};

exports.getChildTimetable = async (req, res) => {
    try {
        const parentId = req.user.userid;
        const studentId = req.params.studentId;

        if (!await authorizeParentChild(parentId, studentId, res)) return; // Check authorization

        const timetableData = await Student.getTimetable(studentId);
        res.json({ timetableData });

    } catch (error) {
        console.error('Error fetching child timetable:', error);
        res.status(500).json({ message: 'Error fetching child timetable', error: error.message });
    }
};

exports.getChildDocuments = async (req, res) => {
    try {
        const parentId = req.user.userid;
        const studentId = req.params.studentId;

        // Authorize parent has access to this child
        if (!await authorizeParentChild(parentId, studentId, res)) return; 

        // Get the child's class ID
        const childProfile = await Student.findById(studentId);
        if (!childProfile || !childProfile.classid) {
            return res.status(404).json({ message: 'Child or child\'s class not found.' });
        }

        // Fetch documents for the child's class using the Document model
        const documents = await Document.getAll({ classid: childProfile.classid });

        // The Document.getAll method already includes authorization checks for the user role
        // Since this controller function is only accessible via the parent route with isParent middleware,
        // and we've verified the parent-child relationship, this should be secure.

        res.json({ documents });

    } catch (error) {
        console.error('Error fetching child documents:', error);
        res.status(500).json({ message: 'Error fetching child documents', error: error.message });
    }
};

// Add other necessary controller functions as needed for parent dashboard features 