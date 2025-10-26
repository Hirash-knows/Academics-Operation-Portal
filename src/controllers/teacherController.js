const Teacher = require('../models/Teacher');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const Marks = require('../models/Marks');

exports.getAllTeachers = async (req, res) => {
    try {
        const teachers = await Teacher.findAll();
        res.json(teachers);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching teachers', error: error.message });
    }
};

exports.getTeacherById = async (req, res) => {
    try {
        const teacher = await Teacher.findById(req.params.id);
        if (!teacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }
        res.json(teacher);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching teacher', error: error.message });
    }
};

exports.createTeacher = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        // Hash password before saving
        const hashedPassword = await bcrypt.hash(req.body.password, 10);
        const teacherData = {
            ...req.body,
            password: hashedPassword
        };

        const teacher = new Teacher(teacherData);
        await teacher.save();
        
        // Remove password from response
        const { password, ...teacherResponse } = teacher;
        res.status(201).json(teacherResponse);
    } catch (error) {
        res.status(500).json({ message: 'Error creating teacher', error: error.message });
    }
};

exports.updateTeacher = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const teacher = await Teacher.findById(req.params.id);
        if (!teacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }

        const updatedTeacher = new Teacher({
            ...teacher,
            ...req.body,
            tid: req.params.id
        });

        await updatedTeacher.update();
        res.json(updatedTeacher);
    } catch (error) {
        res.status(500).json({ message: 'Error updating teacher', error: error.message });
    }
};

exports.deleteTeacher = async (req, res) => {
    try {
        const teacher = await Teacher.findById(req.params.id);
        if (!teacher) {
            return res.status(404).json({ message: 'Teacher not found' });
        }

        await Teacher.delete(req.params.id);
        res.json({ message: 'Teacher deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting teacher', error: error.message });
    }
};

// Additional controller methods for teacher-specific functionality
exports.getTeachersBySubject = async (req, res) => {
    try {
        const teachers = await Teacher.findBySubject(req.params.subjectId);
        res.json(teachers);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching teachers by subject', error: error.message });
    }
};

exports.getTeachersByClass = async (req, res) => {
    try {
        const teachers = await Teacher.findByClass(req.params.classId);
        res.json(teachers);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching teachers by class', error: error.message });
    }
};

exports.getProfile = async (req, res) => {
    try {
        const teacherId = req.user.userid;
        const profile = await Teacher.getProfile(teacherId);
        if (!profile) {
            return res.status(404).json({ message: 'Teacher profile not found' });
        }

        // Get teacher's classes
        const classes = await Teacher.getTeacherClasses(teacherId);
        
        res.json({
            profile,
            classes
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching teacher profile', error: error.message });
    }
};

exports.getSubjects = async (req, res) => {
    try {
        const subjects = await Teacher.getSubjects(req.user.userid);
        res.json(subjects);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching subjects', error: error.message });
    }
};

exports.getTimetable = async (req, res) => {
    try {
        const teacherId = req.user.userid;
        console.log('Fetching timetable for teacher ID:', teacherId); // Log the teacher ID
        const timetable = await Teacher.getTimetable(teacherId);
        res.json(timetable);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching timetable', error: error.message });
    }
};

exports.getStudentsByClass = async (req, res) => {
    try {
        const teacherId = req.user.userid;
        const classId = req.params.classId;

        if (!teacherId) {
            return res.status(401).json({ message: 'Teacher ID not found in token' });
        }

        if (!classId) {
            return res.status(400).json({ message: 'Class ID is required' });
        }

        // Check if the teacher is authorized for this class
        const isClassTeacher = await Teacher.isClassTeacher(teacherId, classId);
        const subjects = await Teacher.getSubjects(teacherId);
        const teachesSubjectInClass = subjects.some(s => String(s.classid) === String(classId));

        if (!isClassTeacher && !teachesSubjectInClass) {
            return res.status(403).json({ 
                message: 'Not authorized to view students for this class',
                details: `Teacher ${teacherId} is not authorized for class ${classId}`
            });
        }

        const students = await Teacher.getStudentsByClass(classId);
        
        if (!students || students.length === 0) {
            return res.status(404).json({ 
                message: 'No students found',
                details: `No students found for class ${classId}`
            });
        }

        res.json(students);
    } catch (error) {
        console.error('Error in getStudentsByClass:', error);
        res.status(500).json({ 
            message: 'Error fetching students', 
            error: error.message,
            details: `Failed to fetch students for class ${req.params.classId}`
        });
    }
};

exports.markAttendance = async (req, res) => {
    try {
        const classId = req.params.classId;
        const teacherId = req.user.userid;
        const { date, studentAttendance } = req.body;

        // Check if the teacher is the class teacher
        const isClassTeacher = await Teacher.isClassTeacher(teacherId, classId);
        
        if (!isClassTeacher) {
            return res.status(403).json({ 
                message: 'Not authorized to mark attendance for this class',
                details: `Only the class teacher can mark attendance for class ${classId}`
            });
        }

        // Proceed with marking attendance
        const result = await Teacher.markClassAttendance({
            classId,
            date,
            attendanceRecords: studentAttendance,
            classteacherid: teacherId
        });

        res.json({ 
            message: 'Attendance marked successfully',
            result
        });
    } catch (error) {
        console.error('Error in markAttendance:', error);
        res.status(500).json({ 
            message: 'Error marking attendance',
            error: error.message
        });
    }
};

exports.getAttendance = async (req, res) => {
    try {
        const { classId } = req.params;
        const date = req.query.date || new Date().toISOString().split('T')[0]; // Default to today if no date provided
        
        const attendance = await Teacher.getClassAttendance(classId, date);
        res.json(attendance);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching attendance', error: error.message });
    }
};

exports.markStudentMarks = async (req, res) => {
    try {
        const teacherId = req.user.userid;
        const subjectId = req.params.subjectId;

        // Verify that this teacher teaches this subject
        const subjects = await Teacher.getSubjects(teacherId);
        const isTeacherSubject = subjects.some(s => s.subject_id.toString() === subjectId.toString());
        
        if (!isTeacherSubject) {
            return res.status(403).json({ message: 'Not authorized to update marks for this subject' });
        }

        await Teacher.markStudentMarks({
            subjectId: req.params.subjectId,
            examtype: req.body.examtype,
            studentMarks: req.body.studentMarks
        });
        res.json({ message: 'Marks updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error updating marks', error: error.message });
    }
};

exports.getStudentMarks = async (req, res) => {
    try {
        const teacherSubjects = await Teacher.getSubjects(req.user.userid);
        const subjectIds = teacherSubjects.map(s => s.subject_id);
        const marks = await Marks.findByStudent(req.params.studentId);
        // Only return marks for teacher's subjects
        const filtered = marks.filter(m => subjectIds.includes(m.subjectid));
        res.json(filtered);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching student marks', error: error.message });
    }
};

// MARKS MANAGEMENT FOR TEACHERS
exports.getAllMarks = async (req, res) => {
    try {
        // Optionally filter by teacher's subjects
        const teacherSubjects = await Teacher.getSubjects(req.user.userid);
        const subjectIds = teacherSubjects.map(s => s.subject_id);
        const marks = await Marks.findAll();
        // Filter marks to only those for teacher's subjects
        const filtered = marks.filter(m => subjectIds.includes(m.subjectid));
        res.json(filtered);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching marks', error: error.message });
    }
};

exports.getSubjectMarks = async (req, res) => {
    try {
        const teacherSubjects = await Teacher.getSubjects(req.user.userid);
        if (!teacherSubjects.some(s => s.subject_id == req.params.subjectId)) {
            return res.status(403).json({ message: 'Not authorized for this subject' });
        }
        const marks = await Marks.findBySubject(req.params.subjectId);
        res.json(marks);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching subject marks', error: error.message });
    }
};

exports.getExamTypeMarks = async (req, res) => {
    try {
        // Optionally check teacher's class/subject
        const marks = await Marks.findByExamType(req.params.examType, req.params.classId);
        res.json(marks);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching exam marks', error: error.message });
    }
};

exports.addMarks = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        // Optionally check teacher's subject
        const teacherSubjects = await Teacher.getSubjects(req.user.userid);
        if (!teacherSubjects.some(s => s.subject_id == req.body.subjectid)) {
            return res.status(403).json({ message: 'Not authorized for this subject' });
        }
        const marks = new Marks(req.body);
        await marks.save();
        res.status(201).json(marks);
    } catch (error) {
        res.status(500).json({ message: 'Error adding marks', error: error.message });
    }
};

exports.updateMarks = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        const { studentId, subjectId, examType } = req.params;
        // Optionally check teacher's subject
        const teacherSubjects = await Teacher.getSubjects(req.user.userid);
        if (!teacherSubjects.some(s => s.subject_id == subjectId)) {
            return res.status(403).json({ message: 'Not authorized for this subject' });
        }
        const marks = new Marks({
            ...req.body,
            studentid: studentId,
            subjectid: subjectId,
            examtype: examType
        });
        await marks.update();
        res.json(marks);
    } catch (error) {
        res.status(500).json({ message: 'Error updating marks', error: error.message });
    }
};

exports.deleteMarks = async (req, res) => {
    try {
        const { studentId, subjectId, examType } = req.params;
        // Optionally check teacher's subject
        const teacherSubjects = await Teacher.getSubjects(req.user.userid);
        if (!teacherSubjects.some(s => s.subject_id == subjectId)) {
            return res.status(403).json({ message: 'Not authorized for this subject' });
        }
        await Marks.delete(studentId, subjectId, examType);
        res.json({ message: 'Marks deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting marks', error: error.message });
    }
};

exports.addBulkMarks = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        const { marksRecords } = req.body;
        const teacherSubjects = await Teacher.getSubjects(req.user.userid);
        const subjectIds = teacherSubjects.map(s => s.subject_id);
        const savedRecords = [];
        for (const record of marksRecords) {
            if (!subjectIds.includes(record.subjectid)) continue;
            const marks = new Marks(record);
            await marks.save();
            savedRecords.push(marks);
        }
        res.status(201).json(savedRecords);
    } catch (error) {
        res.status(500).json({ message: 'Error adding bulk marks', error: error.message });
    }
};

exports.getStudentReport = async (req, res) => {
    try {
        const report = await Marks.getStudentReport(req.params.studentId);
        res.json(report);
    } catch (error) {
        res.status(500).json({ message: 'Error generating student report', error: error.message });
    }
};

exports.getClassReport = async (req, res) => {
    try {
        const { classId, examType } = req.params;
        const report = await Marks.getClassReport(classId, examType);
        res.json(report);
    } catch (error) {
        res.status(500).json({ message: 'Error generating class report', error: error.message });
    }
};

exports.getSubjectToppers = async (req, res) => {
    try {
        const { subjectId, examType } = req.params;
        const limit = req.query.limit ? parseInt(req.query.limit) : 5;
        const toppers = await Marks.getSubjectToppers(subjectId, examType, limit);
        res.json(toppers);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching subject toppers', error: error.message });
    }
}; 