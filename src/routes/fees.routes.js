const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const feesController = require('../controllers/feesController');

// Validation middleware
const validateFee = [
    body('studentid').isInt().withMessage('Student ID is required'),
    body('classid').isInt().withMessage('Class ID is required'),
    body('feetype')
        .isIn(['tuition', 'exam', 'transport', 'library', 'laboratory', 'sports', 'other'])
        .withMessage('Valid fee type is required'),
    body('amount').isFloat({ min: 0 }).withMessage('Valid amount is required'),
    body('duedate').isDate().withMessage('Valid due date is required'),
    body('status')
        .isIn(['pending', 'paid', 'overdue', 'partial'])
        .withMessage('Valid status is required'),
    body('paymentdate').optional().isDate().withMessage('Valid payment date is required'),
    body('paymentmethod')
        .optional()
        .isIn(['cash', 'card', 'bank_transfer', 'cheque', 'online'])
        .withMessage('Valid payment method is required'),
    body('transactionid').optional().isString().withMessage('Valid transaction ID is required'),
    body('remarks').optional().isString().withMessage('Valid remarks are required')
];

const validateBulkFees = [
    body('feeRecords.*.studentid').isInt().withMessage('Student ID is required'),
    body('feeRecords.*.classid').isInt().withMessage('Class ID is required'),
    body('feeRecords.*.feetype')
        .isIn(['tuition', 'exam', 'transport', 'library', 'laboratory', 'sports', 'other'])
        .withMessage('Valid fee type is required'),
    body('feeRecords.*.amount').isFloat({ min: 0 }).withMessage('Valid amount is required'),
    body('feeRecords.*.duedate').isDate().withMessage('Valid due date is required'),
    body('feeRecords.*.status')
        .isIn(['pending', 'paid', 'overdue', 'partial'])
        .withMessage('Valid status is required')
];

// Basic fees routes
router.get('/', feesController.getAllFees);
router.get('/student/:studentId', feesController.getStudentFees);
router.get('/class/:classId', feesController.getClassFees);
router.get('/status/:status', feesController.getFeesByStatus);
router.post('/', validateFee, feesController.addFee);
router.put('/:feeId', validateFee, feesController.updateFee);
router.delete('/:feeId', feesController.deleteFee);

// Bulk fees operations
router.post('/bulk', validateBulkFees, feesController.addBulkFees);

// Reports and analysis
router.get('/overdue', feesController.getOverdueFees);
router.get('/balance/student/:studentId', feesController.getStudentBalance);
router.get('/summary/class/:classId', feesController.getClassFeesSummary);
router.get('/collection/:year/:month', feesController.getMonthlyCollection);

module.exports = router; 