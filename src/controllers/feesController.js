const Fees = require('../models/Fees');
const { validationResult } = require('express-validator');

exports.getAllFees = async (req, res) => {
    try {
        const fees = await Fees.findAll();
        res.json(fees);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching fees', error: error.message });
    }
};

exports.getStudentFees = async (req, res) => {
    try {
        const fees = await Fees.findByStudent(req.params.studentId);
        res.json(fees);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching student fees', error: error.message });
    }
};

exports.getClassFees = async (req, res) => {
    try {
        const fees = await Fees.findByClass(req.params.classId);
        res.json(fees);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching class fees', error: error.message });
    }
};

exports.getFeesByStatus = async (req, res) => {
    try {
        const fees = await Fees.findByStatus(req.params.status);
        res.json(fees);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching fees by status', error: error.message });
    }
};

exports.addFee = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const fee = new Fees(req.body);
        await fee.save();
        res.status(201).json(fee);
    } catch (error) {
        res.status(500).json({ message: 'Error adding fee', error: error.message });
    }
};

exports.updateFee = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const fee = new Fees({
            ...req.body,
            feeid: req.params.feeId
        });

        await fee.update();
        res.json(fee);
    } catch (error) {
        res.status(500).json({ message: 'Error updating fee', error: error.message });
    }
};

exports.deleteFee = async (req, res) => {
    try {
        await Fees.delete(req.params.feeId);
        res.json({ message: 'Fee deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting fee', error: error.message });
    }
};

// Additional fees-specific controller methods
exports.getOverdueFees = async (req, res) => {
    try {
        const overdueFees = await Fees.getOverdueFees();
        res.json(overdueFees);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching overdue fees', error: error.message });
    }
};

exports.getStudentBalance = async (req, res) => {
    try {
        const balance = await Fees.getStudentBalance(req.params.studentId);
        if (!balance) {
            return res.status(404).json({ message: 'No fee records found for student' });
        }
        res.json(balance);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching student balance', error: error.message });
    }
};

exports.getClassFeesSummary = async (req, res) => {
    try {
        const summary = await Fees.getClassFeesSummary(req.params.classId);
        if (!summary) {
            return res.status(404).json({ message: 'No fee records found for class' });
        }
        res.json(summary);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching class fees summary', error: error.message });
    }
};

exports.getMonthlyCollection = async (req, res) => {
    try {
        const { year, month } = req.params;
        const collection = await Fees.getMonthlyCollection(year, month);
        res.json(collection);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching monthly collection', error: error.message });
    }
};

// Bulk fee creation
exports.addBulkFees = async (req, res) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { feeRecords } = req.body;
        const savedRecords = [];

        for (const record of feeRecords) {
            const fee = new Fees(record);
            await fee.save();
            savedRecords.push(fee);
        }

        res.status(201).json(savedRecords);
    } catch (error) {
        res.status(500).json({ message: 'Error adding bulk fees', error: error.message });
    }
}; 