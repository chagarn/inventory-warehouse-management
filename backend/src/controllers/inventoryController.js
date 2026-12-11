const pool = require('../config/database');
const { updateStock } = require('../services/stockService');

exports.getInventory = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT i.inventory_id, i.product_id, i.warehouse_id, i.quantity, i.updated_at,
             p.product_code, p.product_name, p.minimum_stock,
             w.warehouse_name
      FROM inventory i
      JOIN products p ON p.product_id = i.product_id
      JOIN warehouses w ON w.warehouse_id = i.warehouse_id
      ORDER BY p.product_name, w.warehouse_name
    `);
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to retrieve inventory' });
  }
};

exports.getMovements = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT sm.movement_id, sm.product_id, sm.warehouse_id, sm.user_id,
             sm.movement_type, sm.quantity, sm.reference_note, sm.created_at,
             p.product_code, p.product_name, w.warehouse_name
      FROM stock_movements sm
      JOIN products p ON p.product_id = sm.product_id
      JOIN warehouses w ON w.warehouse_id = sm.warehouse_id
      ORDER BY sm.created_at DESC, sm.movement_id DESC
      LIMIT 100
    `);
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to retrieve stock movements' });
  }
};

exports.stockMovement = async (req, res) => {
  try {
    const { productId, warehouseId, quantity, type, note } = req.body;
    if (![productId, warehouseId, quantity].every(Number.isInteger) ||
        productId <= 0 || warehouseId <= 0 || quantity <= 0 ||
        !['IN', 'OUT'].includes(type)) {
      return res.status(400).json({ message: 'Invalid product, warehouse, quantity or movement type' });
    }
    await updateStock({
      productId, warehouseId, quantity, type,
      userId: req.user.userId,
      note
    });
    res.status(200).json({ message: 'Stock movement completed' });
  } catch (error) {
    console.error(error);
    const status = error.message === 'Insufficient stock or inventory not found' ? 400 : 500;
    res.status(status).json({ message: error.message || 'Unable to complete stock movement' });
  }
};
