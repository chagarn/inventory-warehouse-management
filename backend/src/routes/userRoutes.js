const express = require('express');
const router = express.Router();

const {
    getUsers,
    createUser,
    updateUserRole,
    deleteUser
} = require('../controllers/userController');

const {
    authenticateToken,
    authorizeRoles
} = require('../middleware/authMiddleware');

// ทุก API ต้อง Login และเป็น Admin
router.use(authenticateToken);
router.use(authorizeRoles('admin'));

// ดูผู้ใช้งานทั้งหมด
router.get('/', getUsers);
// เพิ่มผู้ใช้งาน
router.post('/', createUser);
// เปลี่ยน Role
router.put('/:id/role', updateUserRole);
// ลบผู้ใช้งาน
router.delete('/:id', deleteUser);

module.exports = router;
