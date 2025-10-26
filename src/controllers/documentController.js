const Document = require('../models/Document');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Parent = require('../models/Parent');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const dir = path.join(__dirname, '../../uploads/documents');
        fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});
const upload = multer({ storage });

exports.uploadDocument = [
    upload.single('document'),
    async (req, res) => {
        try {
            const { classid } = req.body;
            const uploader_id = req.user.userid;
            const uploader_role = req.user.role; // 'teacher' or 'admin'

            // Authorization check for upload (only teachers and admins can upload)
            if (uploader_role !== 'teacher' && uploader_role !== 'admin') {
                 return res.status(403).json({ message: 'Not authorized to upload documents.' });
            }

            if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
            if (!classid) return res.status(400).json({ message: 'Class ID is required for document upload.' });

            // Optional: Verify if the teacher/admin is authorized to upload for this class

            const doc = await Document.upload({
                uploader_id,
                uploader_role,
                classid: classid,
                filename: req.file.filename,
                originalname: req.file.originalname,
                mimetype: req.file.mimetype,
                size: req.file.size
            });
            res.status(201).json(doc);
        } catch (error) {
            console.error('Error uploading document:', error);
            res.status(500).json({ message: 'Error uploading document', error: error.message });
        }
    }
];

exports.getDocuments = async (req, res) => {
    try {
        // Check if user is authenticated
        if (!req.user || !req.user.userid || !req.user.role) {
            return res.status(401).json({ message: 'Authentication required' });
        }

        // Allow fetching documents by classid for authorized users
        const { classid } = req.query; // Expect classid in query params
        const userId = req.user.userid;
        const userRole = req.user.role;

        if (!classid) {
            return res.status(400).json({ message: 'Class ID is required' });
        }

        // Authorization check
        let isAuthorized = false;
        if (userRole === 'admin') {
            isAuthorized = true; // Admins can view all documents
        } else if (userRole === 'teacher') {
            // Check if the teacher is assigned to this class
            const teacher = await Teacher.findById(userId);
            const teacherSubjects = await Teacher.getSubjects(userId);
            const isClassTeacher = await Teacher.isClassTeacher(userId, classid);
            isAuthorized = isClassTeacher || teacherSubjects.some(s => s.classid == classid);
        } else if (userRole === 'student') {
            // Check if the student belongs to the requested class
            const student = await Student.findById(userId);
            if (student && student.classid == classid) {
                isAuthorized = true;
            }
        } else if (userRole === 'parent') {
            // Check if the parent has a child in the requested class
            const children = await Parent.getChildren(userId);
            if (children.some(child => child.classid == classid)) {
                isAuthorized = true;
            }
        }

        if (!isAuthorized) {
            return res.status(403).json({ message: 'Not authorized to view documents for this class.' });
        }

        const docs = await Document.getAll({ classid });
        res.json(docs);
    } catch (error) {
        console.error('Error fetching documents:', error);
        res.status(500).json({ message: 'Error fetching documents', error: error.message });
    }
};

exports.downloadDocument = async (req, res) => {
    try {
        const docId = req.params.id;
        const doc = await Document.getById(docId);
        if (!doc) return res.status(404).json({ message: 'Document not found' });

        const userId = req.user.userid;
        const userRole = req.user.role;

         // Authorization check (similar to getDocuments, but check if user can access this specific document's class)
        let isAuthorized = false;
        if (userRole === 'admin') {
            isAuthorized = true;
        } else if (userRole === 'teacher') {
             // TODO: Check if the teacher is assigned to the document's class
              isAuthorized = true; // Placeholder
        } else if (userRole === 'student') {
             const student = await Student.findById(userId);
             if (student && student.classid == doc.classid) {
                  isAuthorized = true;
             }
         } else if (userRole === 'parent') {
             const children = await Parent.getChildren(userId);
             if (children.some(child => child.classid == doc.classid)) {
                  isAuthorized = true;
             }
         }

        if (!isAuthorized) {
            return res.status(403).json({ message: 'Not authorized to download this document.' });
        }

        const filePath = path.join(__dirname, '../../uploads/documents', doc.filename);
        if (!fs.existsSync(filePath)) return res.status(404).json({ message: 'File not found on server' });

        res.download(filePath, doc.originalname);
    } catch (error) {
        console.error('Error downloading document:', error);
        res.status(500).json({ message: 'Error downloading document', error: error.message });
    }
};

exports.deleteDocument = async (req, res) => {
    try {
        const docId = req.params.id;
        const doc = await Document.getById(docId);
        if (!doc) return res.status(404).json({ message: 'Document not found' });

        // Authorization check (only uploader or admin can delete)
        if (doc.uploader_id !== req.user.userid && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized to delete this document' });
        }

        // Delete file from filesystem
        const filePath = path.join(__dirname, '../../uploads/documents', doc.filename);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        // Delete from database
        await Document.delete(docId);
        res.json({ message: 'Document deleted successfully' });
    } catch (error) {
        console.error('Error deleting document:', error);
        res.status(500).json({ message: 'Error deleting document', error: error.message });
    }
}; 