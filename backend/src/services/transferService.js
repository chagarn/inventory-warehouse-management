const pool = require('../config/database');

async function transferStock({
    productId,
    fromWarehouseId,
    toWarehouseId,
    quantity,
    userId
}) {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        if (!Number.isInteger(quantity) || quantity <= 0) {
            throw new Error('Invalid quantity');
        }

        if (fromWarehouseId === toWarehouseId) {
            throw new Error('Cannot transfer to same warehouse');
        }

        // ลดจำนวนสินค้าในคลังต้นทาง
        const source = await client.query(
            `UPDATE inventory
             SET quantity = quantity - $1
             WHERE product_id = $2
               AND warehouse_id = $3
               AND quantity >= $1
             RETURNING quantity`,
            [quantity, productId, fromWarehouseId]
        );

        if (source.rowCount === 0) {
            throw new Error('Insufficient stock');
        }

        // เพิ่มจำนวนสินค้าในคลังปลายทาง
        await client.query(
            `INSERT INTO inventory
             (product_id, warehouse_id, quantity)
             VALUES ($1, $2, $3)
             ON CONFLICT (product_id, warehouse_id)
             DO UPDATE SET
                quantity = inventory.quantity + EXCLUDED.quantity,
                updated_at = CURRENT_TIMESTAMP`,
            [productId, toWarehouseId, quantity]
        );

        // บันทึกข้อมูลการโอน
        await client.query(
            `INSERT INTO stock_transfers
             (product_id, from_warehouse_id,
              to_warehouse_id, user_id, quantity)
             VALUES ($1, $2, $3, $4, $5)`,
            [
                productId,
                fromWarehouseId,
                toWarehouseId,
                userId || null,
                quantity
            ]
        );

        // บันทึกประวัติฝั่งต้นทาง
        await client.query(
            `INSERT INTO stock_movements
             (product_id, warehouse_id, user_id,
              movement_type, quantity, reference_note)
             VALUES ($1, $2, $3, 'OUT', $4, 'Stock Transfer')`,
            [productId, fromWarehouseId, userId || null, quantity]
        );

        // บันทึกประวัติฝั่งปลายทาง
        await client.query(
            `INSERT INTO stock_movements
             (product_id, warehouse_id, user_id,
              movement_type, quantity, reference_note)
             VALUES ($1, $2, $3, 'IN', $4, 'Stock Transfer')`,
            [productId, toWarehouseId, userId || null, quantity]
        );

        await client.query('COMMIT');

        return { message: 'Transfer completed successfully' };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
}

module.exports = { transferStock };