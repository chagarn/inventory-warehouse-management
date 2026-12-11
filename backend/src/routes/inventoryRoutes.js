const express = require('express');
const router = express.Router();
const { getInventory, getMovements, stockMovement } = require('../controllers/inventoryController');
const { authenticateToken, authorizeRoles } = require('../middleware/authMiddleware');

router.use(authenticateToken);
router.get('/', getInventory);
router.get('/movements', getMovements);
router.post('/movement', authorizeRoles('admin', 'manager', 'staff'), stockMovement);

module.exports = router;
