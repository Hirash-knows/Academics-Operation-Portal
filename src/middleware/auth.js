const jwt = require('jsonwebtoken');

const isStudent = async (req, res, next) => {
    try {
        const token = req.header('Authorization').replace('Bearer ', '');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        if (decoded.role !== 'student') {
            throw new Error();
        }
        
        req.user = decoded;
        req.token = token;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Please authenticate as student' });
    }
};

const isTeacher = async (req, res, next) => {
    try {
        const token = req.header('Authorization').replace('Bearer ', '');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        if (decoded.role !== 'teacher') {
            throw new Error();
        }
        
        req.user = decoded;
        req.token = token;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Please authenticate as teacher' });
    }
};

const isParent = async (req, res, next) => {
    try {
        const token = req.header('Authorization').replace('Bearer ', '');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        if (decoded.role !== 'parent') {
            throw new Error();
        }
        
        req.user = decoded;
        req.token = token;
        next();
    } catch (error) {
        res.status(401).json({ message: 'Please authenticate as parent' });
    }
};

module.exports = {
    isStudent,
    isTeacher,
    isParent
}; 