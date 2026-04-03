const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// @desc   Login user
// @route  POST /api/auth/login
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    try {
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

        if (result.rows.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid email or password.' });
        }

        const user = result.rows[0];
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid email or password.' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.json({
            success: true,
            token,
            user: { id: user.id, name: user.name, email: user.email, role: user.role },
        });
    } catch (err) {
        console.error('Login error:', err.message);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// @desc   Register user
// @route  POST /api/auth/register
const registerUser = async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ success: false, message: 'Please provide all required fields.' });
    }

    try {
        // Check if user exists
        const userExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExists.rows.length > 0) {
            return res.status(400).json({ success: false, message: 'User already exists.' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const result = await pool.query(
            'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role',
            [name, email, hashedPassword, 'user']
        );

        const newUser = result.rows[0];

        // Create token
        const token = jwt.sign(
            { id: newUser.id, email: newUser.email, role: newUser.role },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.status(201).json({
            success: true,
            token,
            user: newUser
        });
    } catch (err) {
        console.error('Register error:', err.message);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// @desc   Get logged-in user profile
// @route  GET /api/auth/me
const getMe = async (req, res) => {
    try {
        const result = await pool.query('SELECT id, name, email, role, job_title, contact_number, bio, index_for_search, share_usage_data FROM users WHERE id = $1', [req.user.id]);
        res.json({ success: true, user: result.rows[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// @desc   Update user profile
// @route  PUT /api/auth/profile
const updateProfile = async (req, res) => {
    const { name, email, job_title, contact_number, bio, index_for_search, share_usage_data } = req.body;

    try {
        const result = await pool.query(
            `UPDATE users SET 
                name = $1, email = $2, job_title = $3, contact_number = $4, bio = $5, 
                index_for_search = $6, share_usage_data = $7 
            WHERE id = $8 RETURNING id, name, email, role, job_title, contact_number, bio, index_for_search, share_usage_data`,
            [name, email, job_title, contact_number, bio, index_for_search, share_usage_data, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ success: false, message: 'User not found.' });
        }

        res.json({ success: true, user: result.rows[0] });
    } catch (err) {
        console.error('Update profile error:', err.message);
        if (err.code === '23505') {
            return res.status(400).json({ success: false, message: 'Email already exists.' });
        }
        res.status(500).json({ success: false, message: 'Server error.' });
    }
};

module.exports = { loginUser, registerUser, getMe, updateProfile };
