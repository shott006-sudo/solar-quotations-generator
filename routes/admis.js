const express = require('express');
const Quotation = require('../models/Quotation');
const User = require('../models/User');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// All routes in this file require admin authentication
router.use(auth, adminAuth);

// @route   GET /api/admin/dashboard/stats
// @desc    Get admin dashboard statistics
// @access  Private (Admin only)
router.get('/dashboard/stats', async (req, res) => {
    try {
        const stats = await Quotation.getStats();
        const totalUsers = await User.findAll();
        
        // Get recent quotations
        const recentQuotations = await Quotation.findAll(1, 5);

        res.json({
            success: true,
            data: {
                stats: {
                    totalQuotations: stats.total,
                    pendingQuotations: stats.pending,
                    approvedQuotations: stats.approved,
                    totalRevenue: stats.revenue,
                    totalUsers: totalUsers.length
                },
                recentQuotations: recentQuotations.quotations
            }
        });

    } catch (error) {
        console.error('Admin stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching admin statistics'
        });
    }
});

// @route   GET /api/admin/quotations
// @desc    Get all quotations (admin view with pagination)
// @access  Private (Admin only)
router.get('/quotations', async (req, res) => {
    try {
        const { page = 1, limit = 10, status } = req.query;
        
        const result = await Quotation.findAll(parseInt(page), parseInt(limit), status);

        res.json({
            success: true,
            data: {
                quotations: result.quotations,
                pagination: {
                    currentPage: result.page,
                    totalPages: result.totalPages,
                    totalQuotations: result.total,
                    hasNext: result.page < result.totalPages,
                    hasPrev: result.page > 1
                }
            }
        });

    } catch (error) {
        console.error('Admin quotations error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching quotations'
        });
    }
});

// @route   PATCH /api/admin/quotations/:id/status
// @desc    Update quotation status (admin only)
// @access  Private (Admin only)
router.patch('/quotations/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['draft', 'sent', 'approved', 'rejected', 'completed'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }

        const updated = await Quotation.updateStatus(req.params.id, status);

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: 'Quotation not found'
            });
        }

        const quotation = await Quotation.findById(req.params.id);

        res.json({
            success: true,
            message: 'Quotation status updated successfully',
            data: {
                quotation
            }
        });

    } catch (error) {
        console.error('Admin update status error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating quotation status'
        });
    }
});

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private (Admin only)
router.get('/users', async (req, res) => {
    try {
        const users = await User.findAll();

        res.json({
            success: true,
            data: {
                users
            }
        });

    } catch (error) {
        console.error('Admin users error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching users'
        });
    }
});

// @route   POST /api/admin/users
// @desc    Create a new user (admin only)
// @access  Private (Admin only)
router.post('/users', async (req, res) => {
    try {
        const { name, email, password, role = 'customer' } = req.body;

        // Validation
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name, email, and password'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters long'
            });
        }

        // Check if user already exists
        const existingUser = await User.findByEmail(email);
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'User already exists with this email'
            });
        }

        // Create user
        const userId = await User.create({
            name,
            email,
            password,
            role
        });

        // Get user data without password
        const user = await User.findById(userId);

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: {
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    created_at: user.created_at
                }
            }
        });

    } catch (error) {
        console.error('Admin create user error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while creating user'
        });
    }
});

// @route   PUT /api/admin/users/:id
// @desc    Update user (admin only)
// @access  Private (Admin only)
router.put('/users/:id', async (req, res) => {
    try {
        const { name, email, role } = req.body;

        // Prevent admin from modifying their own role
        if (parseInt(req.params.id) === req.user.userId && role !== 'admin') {
            return res.status(400).json({
                success: false,
                message: 'Cannot change your own admin role'
            });
        }

        // Check if email is taken by another user
        const existingUser = await User.findByEmail(email);
        if (existingUser && existingUser.id !== parseInt(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: 'Email already taken by another user'
            });
        }

        const updated = await User.update(parseInt(req.params.id), { name, email, role });
        
        if (!updated) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        const user = await User.findById(parseInt(req.params.id));

        res.json({
            success: true,
            message: 'User updated successfully',
            data: {
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                }
            }
        });

    } catch (error) {
        console.error('Admin update user error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating user'
        });
    }
});

// @route   DELETE /api/admin/users/:id
// @desc    Delete user (admin only)
// @access  Private (Admin only)
router.delete('/users/:id', async (req, res) => {
    try {
        // Prevent admin from deleting themselves
        if (parseInt(req.params.id) === req.user.userId) {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete your own account'
            });
        }

        const deleted = await User.delete(parseInt(req.params.id));

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.json({
            success: true,
            message: 'User deleted successfully'
        });

    } catch (error) {
        console.error('Admin delete user error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting user'
        });
    }
});

// @route   GET /api/admin/reports/quotations
// @desc    Get quotation reports for analytics
// @access  Private (Admin only)
router.get('/reports/quotations', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        let dateFilter = '';
        const params = [];

        if (startDate && endDate) {
            dateFilter = 'WHERE created_at BETWEEN ? AND ?';
            params.push(startDate, endDate + ' 23:59:59');
        }

        const [quotationStats] = await require('../config/database').pool.execute(
            `SELECT 
                status,
                COUNT(*) as count,
                SUM(grand_total) as total_revenue
             FROM quotations 
             ${dateFilter}
             GROUP BY status`,
            params
        );

        const [monthlyStats] = await require('../config/database').pool.execute(
            `SELECT 
                DATE_FORMAT(created_at, '%Y-%m') as month,
                COUNT(*) as quotation_count,
                SUM(grand_total) as monthly_revenue
             FROM quotations 
             WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
             GROUP BY DATE_FORMAT(created_at, '%Y-%m')
             ORDER BY month DESC`
        );

        res.json({
            success: true,
            data: {
                quotationStats,
                monthlyStats
            }
        });

    } catch (error) {
        console.error('Admin reports error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while generating reports'
        });
    }
});

module.exports = router;