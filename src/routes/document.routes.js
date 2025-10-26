const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const { isTeacher, isAuthenticated } = require('../middleware/auth');

// Document upload middleware configuration
const multer = require('multer');
const path = require('path');
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../../uploads/documents'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + '-' + file.originalname);
    }
});
const upload = multer({ storage });

// Protected routes - only teachers can modify documents
router.post('/', isTeacher, upload.single('document'), documentController.uploadDocument);
router.delete('/:id', isTeacher, documentController.deleteDocument);

// Protected routes - any authenticated user can view/download documents
router.get('/', isAuthenticated, documentController.getDocuments);
router.get('/:id', isAuthenticated, documentController.getDocument);
router.get('/:id/download', isAuthenticated, documentController.downloadDocument);

module.exports = router; 