
const express = require('express');
const router = express.Router();

const { authenticate, authorize } = require('../middleware/auth');

const db = require('../db');
const bcrypt = require('bcryptjs');

const { success, error } = require('../util');

// 1. ADD STAFF
// POST /staff/add

router.post(
    '/add',
    authenticate,
    authorize('admin'),
    async (req, res) => {
        try {
            const {
                name,
                email,
                password,
                phone,
                designation
            } = req.body;

            if (!name || !email || !password) {
                return res.status(400).json(
                    error('Name, email and password are required')
                );
            }

            // Check duplicate email
            const [existing] = await db.execute(
                'SELECT user_id FROM users WHERE email = ?',
                [email]
            );

            if (existing.length > 0) {
                return res.status(409).json(
                    error('Email already exists')
                );
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            const sql = `
                INSERT INTO users
                (name, email, password, phone, designation, role, is_active)
                VALUES (?, ?, ?, ?, ?, 'staff', TRUE)
            `;

            const [result] = await db.execute(sql, [
                name,
                email,
                hashedPassword,
                phone || null,
                designation || null
            ]);

            res.status(201).json(
                success({
                    message: 'Staff created successfully',
                    staffId: result.insertId
                })
            );

        } catch (err) {
            console.log(err);
            res.status(500).json(
                error('Unable to add staff')
            );
        }
    }
);


// 2. GET ALL STAFF
// GET /staff/all

router.get(
    '/all',
    authenticate,
    authorize('admin'),
    async (req, res) => {
        try {
            const sql = `
                SELECT
                    user_id,
                    name,
                    email,
                    phone,
                    designation,
                    role,
                    is_active
                FROM users
                WHERE role = 'staff'
                ORDER BY user_id DESC
            `;

            const [rows] = await db.execute(sql);

            res.json(success(rows));

        } catch (err) {
            console.log(err);
            res.status(500).json(
                error('Unable to fetch staff')
            );
        }
    }
);


// 3. GET STAFF BY ID
// GET /staff/:staffId

router.get(
    '/:staffId',
    authenticate,
    authorize('admin'),
    async (req, res) => {
        try {
            const { staffId } = req.params;

            const sql = `
                SELECT
                    user_id,
                    name,
                    email,
                    phone,
                    designation,
                    role,
                    is_active
                FROM users
                WHERE user_id = ?
                AND role = 'staff'
            `;

            const [rows] = await db.execute(sql, [staffId]);

            if (rows.length === 0) {
                return res.status(404).json(
                    error('Staff not found')
                );
            }

            res.json(success(rows[0]));

        } catch (err) {
            console.log(err);
            res.status(500).json(
                error('Unable to fetch staff')
            );
        }
    }
);


// 4. UPDATE STAFF
// PUT /staff/update/:staffId

router.put(
    '/update/:staffId',
    authenticate,
    authorize('admin'),
    async (req, res) => {
        try {
            const { staffId } = req.params;

            const {
                name,
                email,
                phone,
                designation
            } = req.body;

            if (!name || !email) {
                return res.status(400).json(
                    error('Name and email are required')
                );
            }

            const [staff] = await db.execute(
                `SELECT user_id
                 FROM users
                 WHERE user_id = ?
                 AND role = 'staff'`,
                [staffId]
            );

            if (staff.length === 0) {
                return res.status(404).json(
                    error('Staff not found')
                );
            }

            const [existing] = await db.execute(
                `SELECT user_id
                 FROM users
                 WHERE email = ? AND user_id != ?`,
                [email, staffId]
            );

            if (existing.length > 0) {
                return res.status(409).json(
                    error('Email already exists')
                );
            }

            const sql = `
                UPDATE users
                SET name = ?,
                    email = ?,
                    phone = ?,
                    designation = ?
                WHERE user_id = ?
                AND role = 'staff'
            `;

            await db.execute(sql, [
                name,
                email,
                phone || null,
                designation || null,
                staffId
            ]);

            res.json(
                success('Staff updated successfully')
            );

        } catch (err) {
            console.log(err);
            res.status(500).json(
                error('Unable to update staff')
            );
        }
    }
);


// 5. DEACTIVATE STAFF
// DELETE /staff/deactivate/:staffId

router.delete(
    '/deactivate/:staffId',
    authenticate,
    authorize('admin'),
    async (req, res) => {
        try {
            const { staffId } = req.params;

            const sql = `
                UPDATE users
                SET is_active = FALSE
                WHERE user_id = ?
                AND role = 'staff'
                AND is_active = TRUE
            `;

            const [result] = await db.execute(sql, [staffId]);

            if (result.affectedRows === 0) {
                return res.status(404).json(
                    error('Staff not found or already inactive')
                );
            }

            res.json(
                success('Staff deactivated successfully')
            );

        } catch (err) {
            console.log(err);
            res.status(500).json(
                error('Unable to deactivate staff')
            );
        }
    }
);


// 6. ACTIVATE STAFF
// PUT /staff/activate/:staffId

router.put(
    '/activate/:staffId',
    authenticate,
    authorize('admin'),
    async (req, res) => {
        try {
            const { staffId } = req.params;

            const sql = `
                UPDATE users
                SET is_active = TRUE
                WHERE user_id = ?
                AND role = 'staff'
                AND is_active = FALSE
            `;

            const [result] = await db.execute(sql, [staffId]);

            if (result.affectedRows === 0) {
                return res.status(404).json(
                    error('Staff not found or already active')
                );
            }

            res.json(
                success('Staff reactivated successfully')
            );

        } catch (err) {
            console.log(err);
            res.status(500).json(
                error('Unable to activate staff')
            );
        }
    }
);

module.exports = router;
