
const pool = require('../config/database');
const bcrypt = require('bcrypt');

// GET: แสดงผู้ใช้งานทั้งหมด
exports.getUsers = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                user_id,
                username,
                full_name,
                role,
                created_at
            FROM users
            ORDER BY user_id
        `);

        res.json(result.rows);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Internal Server Error'
        });
    }
};

// POST: เพิ่มผู้ใช้งาน
exports.createUser = async (req, res) => {
    try {
        const { username, password, full_name, role } = req.body;

        // ตรวจสอบข้อมูล
        if (!username || !password || !full_name || !role) {
            return res.status(400).json({
                message: 'Please complete all fields'
            });
        }

        // ตรวจสอบ Role
        const allowedRoles = ['admin', 'manager', 'staff'];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                message: 'Invalid role'
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: 'Password must be at least 8 characters'
            });
        }

        // Hash Password
        const hashedPassword = await bcrypt.hash(password, 10);

        const result = await pool.query(
            `INSERT INTO users
                (username, password, full_name, role)
             VALUES ($1, $2, $3, $4)
             RETURNING user_id, username, full_name, role, created_at`,
            [username, hashedPassword, full_name, role]
        );

        res.status(201).json({
            message: 'User created successfully',
            user: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        if (error.code === '23505') {
            return res.status(409).json({
                message: 'Username already exists'
            });
        }

        res.status(500).json({
            message: 'Internal Server Error'
        });
    }
};

// PUT: เปลี่ยน Role ของผู้ใช้งาน
exports.updateUserRole = async (req, res) => {
    try {
        const { id } = req.params;
        const { role } = req.body;

        const allowedRoles = ['admin', 'manager', 'staff'];

        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                message: 'Invalid role'
            });
        }

        // ป้องกัน Admin เปลี่ยนสิทธิ์ตัวเอง
        if (Number(id) === Number(req.user.userId)) {
            return res.status(400).json({
                message: 'You cannot change your own role'
            });
        }

        const result = await pool.query(
            `UPDATE users
             SET role = $1
             WHERE user_id = $2
             RETURNING user_id, username, full_name, role`,
            [role, id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.json({
            message: 'User role updated successfully',
            user: result.rows[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Internal Server Error'
        });
    }
};

// DELETE: ลบผู้ใช้งาน
exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        // ป้องกันการลบบัญชีตัวเอง
        if (Number(id) === Number(req.user.userId)) {
            return res.status(400).json({
                message: 'You cannot delete your own account'
            });
        }

        const result = await pool.query(
            `DELETE FROM users
             WHERE user_id = $1
             RETURNING user_id`,
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        res.json({
            message: 'User deleted successfully'
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Unable to delete user'
        });
    }
};
