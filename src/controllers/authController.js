const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../config/database');

exports.studentLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Find student
        const [students] = await db.query('SELECT * FROM student WHERE email = ?', [email]);
        const student = students[0];
        
        if (!student) {
            return res.status(401).json({ message: 'Invalid login credentials' });
        }
        
        // Check password
        const isMatch = await bcrypt.compare(password, student.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid login credentials' });
        }
        
        // Generate token
        const token = jwt.sign(
            { userid: student.studentid, role: 'student', classid: student.classid },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );
        
        res.json({ token, classid: student.classid, studentid: student.studentid, name: student.name });
    } catch (error) {
        res.status(500).json({ message: 'Error logging in', error: error.message });
    }
};

exports.teacherLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log('Login attempt for teacher:', email);
        
        // Find teacher
        const [teachers] = await db.query('SELECT * FROM teacher WHERE email = ?', [email]);
        const teacher = teachers[0];
        
        if (!teacher) {
            console.log('Teacher not found');
            return res.status(401).json({ message: 'Invalid login credentials' });
        }
        
        console.log('Found teacher:', teacher.name);
        console.log('Stored password hash:', teacher.password);
        
        // Check password
        const isMatch = await bcrypt.compare(password, teacher.password);
        console.log('Password match result:', isMatch);
        
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid login credentials' });
        }
        
        // Generate token
        const token = jwt.sign(
            { userid: teacher.tid, role: 'teacher' },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );
        
        res.json({ 
            token,
            name: teacher.name,
            email: teacher.email,
            tid: teacher.tid
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Error logging in', error: error.message });
    }
};

exports.parentLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log('Login attempt for parent:', email);

        // Find parent
        const [parents] = await db.query('SELECT * FROM parents WHERE email = ?', [email]);
        const parent = parents[0];

        if (!parent) {
            console.log('Parent not found');
            return res.status(401).json({ message: 'Invalid login credentials' });
        }

        console.log('Found parent:', parent.name);

        // Check password
        const isMatch = await bcrypt.compare(password, parent.password);
        console.log('Password match result:', isMatch);

        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid login credentials' });
        }

        // Generate token
        const token = jwt.sign(
            { userid: parent.parentid, role: 'parent' },
            process.env.JWT_SECRET,
            { expiresIn: '24h' } // Token expires in 24 hours
        );

        res.json({ token, parentid: parent.parentid, name: parent.name });
    } catch (error) {
        console.error('Parent login error:', error);
        res.status(500).json({ message: 'Error logging in', error: error.message });
    }
};

exports.studentLogout = async (req, res) => {
    try {
        // Since we're using JWT, we don't need to do anything server-side
        // The client will remove the token
        res.json({ message: 'Logged out successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error logging out', error: error.message });
    }
};

exports.teacherLogout = async (req, res) => {
    try {
        // Since we're using JWT, we don't need to do anything server-side
        // The client will remove the token
        res.json({ message: 'Logged out successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Error logging out', error: error.message });
    }
}; 