
const pool = require('../config/database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// POST: Login
exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;

        // ตรวจสอบข้อมูลที่ส่งมา
        if (!username || !password) {
            return res.status(400).json({
                message: 'Please enter username and password'
            });
        }

        // ค้นหาผู้ใช้จากฐานข้อมูล
        const result = await pool.query(
            `SELECT
                user_id,
                username,
                password,
                full_name,
                role,
                is_active
            FROM users
            WHERE username = $1`,
            [username]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                message: 'Invalid username or password'
            });
        }

        const user = result.rows[0];

        // ตรวจสอบว่าบัญชีถูกเปิดใช้งานหรือไม่
        if (!user.is_active) {
            return res.status(403).json({
                message: 'Your account has been deactivated'
            });
        }

        // เปรียบเทียบรหัสผ่านกับ Hash ในฐานข้อมูล
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: 'Invalid username or password'
            });
        }

        // สร้าง JWT Token
        const token = jwt.sign(
            {
                userId: user.user_id,
                role: user.role
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        // ส่งข้อมูลกลับไปยัง Frontend
        res.json({
            message: 'Login successful',
            token,
            user: {
                userId: user.user_id,
                username: user.username,
                fullName: user.full_name,
                role: user.role
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Internal Server Error'
        });
    }
};
