const { pool } = require('../config/database');

class Quotation {
    // Generate unique quotation number
    static async generateQuotationNumber() {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        
        // Count today's quotations
        const [countRows] = await pool.execute(
            'SELECT COUNT(*) as count FROM quotations WHERE DATE(created_at) = CURDATE()'
        );
        
        const count = countRows[0].count + 1;
        return `SQ-${year}${month}${day}-${String(count).padStart(3, '0')}`;
    }

    // Create a new quotation
    static async create(quotationData) {
        const {
            customerName, contactNumber, email, address, paymentMethod,
            systemType, systemCapacity, panelType, panelQuantity, panelPrice,
            inverterType, inverterCapacity, inverterPrice, designCharges,
            pullOutTest, components, createdBy
        } = quotationData;

        // Calculate totals
        const panelTotal = panelQuantity * panelPrice;
        const inverterTotal = inverterPrice;
        const subtotal = panelTotal + inverterTotal + parseFloat(designCharges || 0) + parseFloat(pullOutTest || 0);
        const grandTotal = subtotal;

        // Generate quotation number
        const quotationNumber = await this.generateQuotationNumber();

        const [result] = await pool.execute(
            `INSERT INTO quotations (
                quotation_number, customer_name, contact_number, email, address,
                payment_method, system_type, system_capacity, panel_type, panel_quantity,
                panel_price, inverter_type, inverter_capacity, inverter_price,
                design_charges, pull_out_test, subtotal, grand_total, components, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                quotationNumber, customerName, contactNumber, email, address,
                paymentMethod, systemType, systemCapacity, panelType, panelQuantity,
                panelPrice, inverterType, inverterCapacity, inverterPrice,
                designCharges, pullOutTest, subtotal, grandTotal,
                JSON.stringify(components || []), createdBy
            ]
        );

        return result.insertId;
    }

    // Get quotation by ID
    static async findById(id) {
        const [rows] = await pool.execute(
            `SELECT q.*, u.name as created_by_name, u.email as created_by_email 
             FROM quotations q 
             LEFT JOIN users u ON q.created_by = u.id 
             WHERE q.id = ?`,
            [id]
        );
        return rows[0];
    }

    // Get all quotations for a user
    static async findByUser(userId) {
        const [rows] = await pool.execute(
            `SELECT id, quotation_number, customer_name, system_capacity, 
                    grand_total, status, created_at 
             FROM quotations 
             WHERE created_by = ? 
             ORDER BY created_at DESC`,
            [userId]
        );
        return rows;
    }

    // Get all quotations (for admin)
    static async findAll(page = 1, limit = 10, status = null) {
        const offset = (page - 1) * limit;
        let query = `SELECT q.*, u.name as created_by_name 
                     FROM quotations q 
                     LEFT JOIN users u ON q.created_by = u.id`;
        let countQuery = 'SELECT COUNT(*) as total FROM quotations';
        const params = [];
        const countParams = [];

        if (status) {
            query += ' WHERE q.status = ?';
            countQuery += ' WHERE status = ?';
            params.push(status);
            countParams.push(status);
        }

        query += ' ORDER BY q.created_at DESC LIMIT ? OFFSET ?';
        params.push(limit, offset);

        const [rows] = await pool.execute(query, params);
        const [countRows] = await pool.execute(countQuery, countParams);

        return {
            quotations: rows,
            total: countRows[0].total,
            page: parseInt(page),
            totalPages: Math.ceil(countRows[0].total / limit)
        };
    }

    // Update quotation status
    static async updateStatus(id, status) {
        const [result] = await pool.execute(
            'UPDATE quotations SET status = ? WHERE id = ?',
            [status, id]
        );
        return result.affectedRows > 0;
    }

    // Update quotation
    static async update(id, quotationData) {
        const {
            customerName, contactNumber, email, address, paymentMethod,
            systemType, systemCapacity, panelType, panelQuantity, panelPrice,
            inverterType, inverterCapacity, inverterPrice, designCharges,
            pullOutTest, components
        } = quotationData;

        // Recalculate totals
        const panelTotal = panelQuantity * panelPrice;
        const inverterTotal = inverterPrice;
        const subtotal = panelTotal + inverterTotal + parseFloat(designCharges || 0) + parseFloat(pullOutTest || 0);
        const grandTotal = subtotal;

        const [result] = await pool.execute(
            `UPDATE quotations SET 
                customer_name = ?, contact_number = ?, email = ?, address = ?,
                payment_method = ?, system_type = ?, system_capacity = ?, panel_type = ?,
                panel_quantity = ?, panel_price = ?, inverter_type = ?, inverter_capacity = ?,
                inverter_price = ?, design_charges = ?, pull_out_test = ?,
                subtotal = ?, grand_total = ?, components = ?
             WHERE id = ?`,
            [
                customerName, contactNumber, email, address, paymentMethod,
                systemType, systemCapacity, panelType, panelQuantity, panelPrice,
                inverterType, inverterCapacity, inverterPrice, designCharges,
                pullOutTest, subtotal, grandTotal, JSON.stringify(components || []), id
            ]
        );

        return result.affectedRows > 0;
    }

    // Delete quotation
    static async delete(id) {
        const [result] = await pool.execute(
            'DELETE FROM quotations WHERE id = ?',
            [id]
        );
        return result.affectedRows > 0;
    }

    // Get dashboard statistics
    static async getStats() {
        const [totalRows] = await pool.execute('SELECT COUNT(*) as total FROM quotations');
        const [pendingRows] = await pool.execute('SELECT COUNT(*) as pending FROM quotations WHERE status = "sent"');
        const [approvedRows] = await pool.execute('SELECT COUNT(*) as approved FROM quotations WHERE status = "approved"');
        const [revenueRows] = await pool.execute('SELECT SUM(grand_total) as revenue FROM quotations WHERE status = "approved"');

        return {
            total: totalRows[0].total,
            pending: pendingRows[0].pending,
            approved: approvedRows[0].approved,
            revenue: revenueRows[0].revenue || 0
        };
    }
}

module.exports = Quotation;