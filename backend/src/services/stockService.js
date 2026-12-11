const pool = require('../config/database');

async function updateStock({
    productId,
    warehouseId,
    quantity,
    type,
    userId,
    note
}) {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // ตรวจสอบข้อมูลที่จำเป็น
        if (!Number.isInteger(quantity) || quantity <= 0) {
            throw new Error('Invalid quantity');
        }

        if (!['IN', 'OUT'].includes(type)) {
            throw new Error('Invalid movement type');
        }

        // รับสินค้าเข้า
        if (type === 'IN') {
            await client.query(
                `INSERT INTO inventory
                (product_id, warehouse_id, quantity)
                VALUES ($1, $2, $3)
                ON CONFLICT (product_id, warehouse_id)
                DO UPDATE SET
                    quantity = inventory.quantity + EXCLUDED.quantity,
                    updated_at = CURRENT_TIMESTAMP`,
                [productId, warehouseId, quantity]
            );
        }

        // เบิกสินค้าออก
        if (type === 'OUT') {
            const result = await client.query(
                `UPDATE inventory
                 SET quantity = quantity - $1,
                     updated_at = CURRENT_TIMESTAMP
                 WHERE product_id = $2
                   AND warehouse_id = $3
                   AND quantity >= $1
                 RETURNING quantity`,
                [quantity, productId, warehouseId]
            );

            if (result.rowCount === 0) {
                throw new Error('Insufficient stock or inventory not found');
            }
        }

        // บันทึกประวัติ
        await client.query(
            `INSERT INTO stock_movements
            (product_id, warehouse_id, user_id,
             movement_type, quantity, reference_note)
            VALUES ($1, $2, $3, $4, $5, $6)`,
            [
                productId,
                warehouseId,
                userId || null,
                type,
                quantity,
                note || null
            ]
        );

        await client.query('COMMIT');

        return {
            message: 'Stock updated successfully'
        };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
}

module.exports = { updateStock };