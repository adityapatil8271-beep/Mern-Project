
const express = require('express');
const router = express.Router();

const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

require('dotenv').config();

const { success, error } = require('../util');

// POST API - User Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json(
                error('Email and password are required')
            );
        }

        // Fetch user from database
        const sql = `
            SELECT
                user_id,
                name,
                email,
                password,
                role,
                is_active
            FROM users
            WHERE email = ?
        `;

        const [rows] = await db.execute(sql, [email]);

        if (rows.length === 0) {
            return res.status(401).json(
                error('Invalid email or password')
            );
        }

        const user = rows[0];

        // Check account status
        if (!user.is_active) {
            return res.status(403).json(
                error('Account is inactive')
            );
        }

        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json(
                error('Invalid email or password')
            );
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                userId: user.user_id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '1d'
            }
        );

        res.json(
            success({
                message: 'Login successful',
                user: {
                    user_id: user.user_id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                },
                token: token
            })
        );

    } catch (err) {
        console.log('Login error:', err);

        res.status(500).json(
            error('Internal server error')
        );
    }
});

module.exports = router;
