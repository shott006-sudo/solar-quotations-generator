const express = require('express');
const Quotation = require('../models/Quotation');
const { auth, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/quotations
// @desc    Create a new quotation
// @access  Private
router.post('/', auth, async (req, res) => {
    try {
        const {
            customerName,
            contactNumber,
            email,
            address,
            paymentMethod,
            systemType,
            systemCapacity,
            panelType,
            panelQuantity,
            panelPrice,
            inverterType,
            inverterCapacity,
            inverterPrice,
            designCharges = 0,
            pullOutTest = 0,
            components = []
        } = req.body;

        // Validation
        if (!customerName || !systemType || !systemCapacity) {
            return res.status(400).json({
                success: false,
                message: 'Please provide customer name, system type, and system capacity'
            });
        }

        // Create quotation
        const quotationId = await Quotation.create({
            customerName,
            contactNumber,
            email,
            address,
            paymentMethod,
            systemType,
            systemCapacity: parseFloat(systemCapacity),
            panelType,
            panelQuantity: parseInt(panelQuantity) || 0,
            panelPrice: parseFloat(panelPrice) || 0,
            inverterType,
            inverterCapacity: parseFloat(inverterCapacity) || 0,
            inverterPrice: parseFloat(inverterPrice) || 0,
            designCharges: parseFloat(designCharges) || 0,
            pullOutTest: parseFloat(pullOutTest) || 0,
            components,
            createdBy: req.user.userId
        });

        // Get the created quotation
        const quotation = await Quotation.findById(quotationId);

        res.status(201).json({
            success: true,
            message: 'Quotation created successfully',
            data: {
                quotation
            }
        });

    } catch (error) {
        console.error('Create quotation error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while creating quotation',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// @route   GET /api/quotations
// @desc    Get all quotations for logged-in user
// @access  Private
router.get('/', auth, async (req, res) => {
    try {
        const quotations = await Quotation.findByUser(req.user.userId);

        res.json({
            success: true,
            data: {
                quotations
            }
        });

    } catch (error) {
        console.error('Get quotations error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching quotations'
        });
    }
});

// @route   GET /api/quotations/:id
// @desc    Get single quotation by ID
// @access  Private (or public with token for sharing)
router.get('/:id', optionalAuth, async (req, res) => {
    try {
        const quotation = await Quotation.findById(req.params.id);

        if (!quotation) {
            return res.status(404).json({
                success: false,
                message: 'Quotation not found'
            });
        }

        // If user is logged in, check if they own the quotation or are admin
        if (req.user) {
            if (quotation.created_by !== req.user.userId && req.user.role !== 'admin') {
                return res.status(403).json({
                    success: false,
                    message: 'Access denied to this quotation'
                });
            }
        }

        res.json({
            success: true,
            data: {
                quotation
            }
        });

    } catch (error) {
        console.error('Get quotation error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while fetching quotation'
        });
    }
});

// @route   PUT /api/quotations/:id
// @desc    Update a quotation
// @access  Private
router.put('/:id', auth, async (req, res) => {
    try {
        const quotation = await Quotation.findById(req.params.id);

        if (!quotation) {
            return res.status(404).json({
                success: false,
                message: 'Quotation not found'
            });
        }

        // Check if user owns the quotation or is admin
        if (quotation.created_by !== req.user.userId && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied to update this quotation'
            });
        }

        const {
            customerName,
            contactNumber,
            email,
            address,
            paymentMethod,
            systemType,
            systemCapacity,
            panelType,
            panelQuantity,
            panelPrice,
            inverterType,
            inverterCapacity,
            inverterPrice,
            designCharges,
            pullOutTest,
            components
        } = req.body;

        const updated = await Quotation.update(req.params.id, {
            customerName,
            contactNumber,
            email,
            address,
            paymentMethod,
            systemType,
            systemCapacity: parseFloat(systemCapacity),
            panelType,
            panelQuantity: parseInt(panelQuantity) || 0,
            panelPrice: parseFloat(panelPrice) || 0,
            inverterType,
            inverterCapacity: parseFloat(inverterCapacity) || 0,
            inverterPrice: parseFloat(inverterPrice) || 0,
            designCharges: parseFloat(designCharges) || 0,
            pullOutTest: parseFloat(pullOutTest) || 0,
            components: components || []
        });

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: 'Quotation not found'
            });
        }

        const updatedQuotation = await Quotation.findById(req.params.id);

        res.json({
            success: true,
            message: 'Quotation updated successfully',
            data: {
                quotation: updatedQuotation
            }
        });

    } catch (error) {
        console.error('Update quotation error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating quotation'
        });
    }
});

// @route   DELETE /api/quotations/:id
// @desc    Delete a quotation
// @access  Private
router.delete('/:id', auth, async (req, res) => {
    try {
        const quotation = await Quotation.findById(req.params.id);

        if (!quotation) {
            return res.status(404).json({
                success: false,
                message: 'Quotation not found'
            });
        }

        // Check if user owns the quotation or is admin
        if (quotation.created_by !== req.user.userId && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied to delete this quotation'
            });
        }

        const deleted = await Quotation.delete(req.params.id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: 'Quotation not found'
            });
        }

        res.json({
            success: true,
            message: 'Quotation deleted successfully'
        });

    } catch (error) {
        console.error('Delete quotation error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while deleting quotation'
        });
    }
});

// @route   PATCH /api/quotations/:id/status
// @desc    Update quotation status
// @access  Private (Admin or owner)
router.patch('/:id/status', auth, async (req, res) => {
    try {
        const { status } = req.body;
        const validStatuses = ['draft', 'sent', 'approved', 'rejected', 'completed'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status'
            });
        }

        const quotation = await Quotation.findById(req.params.id);

        if (!quotation) {
            return res.status(404).json({
                success: false,
                message: 'Quotation not found'
            });
        }

        // Only admin or quotation owner can update status
        if (quotation.created_by !== req.user.userId && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Access denied to update quotation status'
            });
        }

        const updated = await Quotation.updateStatus(req.params.id, status);

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: 'Quotation not found'
            });
        }

        const updatedQuotation = await Quotation.findById(req.params.id);

        res.json({
            success: true,
            message: 'Quotation status updated successfully',
            data: {
                quotation: updatedQuotation
            }
        });

    } catch (error) {
        console.error('Update status error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while updating quotation status'
        });
    }
});

module.exports = router;