const express = require('express');
const router = express.Router();

const {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
} = require('../controllers/productController');

const {
    authenticateToken,
    authorizeRoles
} = require('../middleware/authMiddleware');

// ทุก API ในไฟล์นี้ต้อง Login ก่อน
router.use(authenticateToken);

// ทุก Role สามารถดูสินค้าได้
router.get('/', getProducts);
router.get('/:id', getProductById);

// เฉพาะ Admin และ Manager เพิ่ม/แก้ไขสินค้าได้
router.post('/', authorizeRoles('admin', 'manager'), createProduct);
router.put('/:id', authorizeRoles('admin', 'manager'), updateProduct);

// เฉพาะ Admin ลบสินค้าได้
router.delete('/:id', authorizeRoles('admin'), deleteProduct);

module.exports = router;