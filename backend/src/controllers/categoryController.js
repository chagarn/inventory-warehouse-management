
const pool = require('../config/database');

// GET: ดึงประเภทสินค้าทั้งหมด
exports.getCategories = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                category_id,
                category_name
            FROM categories
            ORDER BY category_id
        `);

        res.json(result.rows);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Failed to fetch categories'
        });
    }
};
