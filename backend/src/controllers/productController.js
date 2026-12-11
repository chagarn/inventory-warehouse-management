const pool = require('../config/database');

// GET: ดึงข้อมูลสินค้าทั้งหมด
exports.getProducts = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                p.product_id,
                p.product_code,
                p.product_name,
                c.category_name,
                p.price,
                p.unit
            FROM products p
            LEFT JOIN categories c
                ON p.category_id = c.category_id
            ORDER BY p.product_id
        `);

        res.status(200).json(result.rows);

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Internal Server Error'
        });
    }
};

// POST: เพิ่มสินค้าใหม่
exports.createProduct = async (req, res) => {
    try {
        const {
            product_code,
            product_name,
            category_id,
            price,
            unit
        } = req.body;

        if (!product_code || !product_name || !unit) {
            return res.status(400).json({
                message: 'Please provide required fields'
            });
        }

        const result = await pool.query(
            `INSERT INTO products
            (product_code, product_name, category_id, price, unit)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [
                product_code,
                product_name,
                category_id,
                price,
                unit
            ]
        );

        res.status(201).json({
            message: 'Product created successfully',
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Cannot create product'
        });
    }
};

// GET: ดูสินค้าเฉพาะรายการ
exports.getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'SELECT * FROM products WHERE product_id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        res.status(500).json({
            message: 'Cannot retrieve product'
        });
    }
};

exports.updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            product_code,
            product_name,
            category_id,
            price,
            unit
        } = req.body;

        const result = await pool.query(
            `UPDATE products
             SET product_code = $1,
                 product_name = $2,
                 category_id = $3,
                 price = $4,
                 unit = $5
             WHERE product_id = $6
             RETURNING *`,
            [
                product_code,
                product_name,
                category_id,
                price,
                unit,
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.status(200).json({
            message: 'Product updated successfully',
            data: result.rows[0]
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Cannot update product'
        });
    }
};

exports.deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            'DELETE FROM products WHERE product_id = $1 RETURNING *',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: 'Product not found'
            });
        }

        res.status(200).json({
            message: 'Product deleted successfully'
        });

    } catch (error) {
        res.status(500).json({
            message: 'Cannot delete product'
        });
    }
};