const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from frontend folder
app.use(express.static(path.join(__dirname, '../frontend')));

// Test route
app.get('/api/health', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Server is healthy',
        timestamp: new Date().toISOString()
    });
});

// Serve frontend pages
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/login.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dashboard.html'));
});

app.get('/quotation-form', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/quotation-form.html'));
});

app.get('/generated-quotation.html', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/generated-quotation.html'));
});

app.get('/appliance-calculator', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/appliance-calculator.html'));
});

app.get('/admin-dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/admin-dashboard.html'));
});

// ======== MOCK API ROUTES (for testing without database) ========

// Helper function to check authentication
const checkAuth = (req) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) return null;
    
    if (token.includes('admin')) {
        return {
            id: 1,
            name: 'Admin User',
            email: 'admin@solar.com',
            role: 'admin'
        };
    } else if (token.includes('user')) {
        return {
            id: 2,
            name: 'Test User',
            email: 'user@solar.com',
            role: 'customer'
        };
    }
    return null;
};

// Mock login endpoint
app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    
    // Mock admin user
    if (email === 'admin@solar.com' && password === 'admin123') {
        return res.json({
            success: true,
            data: {
                token: 'mock-jwt-token-for-admin',
                user: {
                    id: 1,
                    name: 'Admin User',
                    email: 'admin@solar.com',
                    role: 'admin'
                }
            }
        });
    }
    // Mock regular user
    else if (email === 'user@solar.com' && password === 'user123') {
        return res.json({
            success: true,
            data: {
                token: 'mock-jwt-token-for-user',
                user: {
                    id: 2,
                    name: 'Test User',
                    email: 'user@solar.com',
                    role: 'customer'
                }
            }
        });
    }
    else {
        return res.status(400).json({
            success: false,
            message: 'Invalid credentials'
        });
    }
});

// Mock user info endpoint
app.get('/api/auth/me', (req, res) => {
    const user = checkAuth(req);
    
    if (!user) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized'
        });
    }

    res.json({
        success: true,
        data: { user }
    });
});

// Mock register endpoint
app.post('/api/auth/register', (req, res) => {
    const { name, email, password } = req.body;
    
    if (!name || !email || !password) {
        return res.status(400).json({
            success: false,
            message: 'Please provide name, email, and password'
        });
    }
    
    res.json({
        success: true,
        message: 'User registered successfully',
        data: {
            token: 'mock-jwt-token-for-new-user',
            user: {
                id: 3,
                name: name,
                email: email,
                role: 'customer'
            }
        }
    });
});

// Mock update profile
app.put('/api/auth/profile', (req, res) => {
    const user = checkAuth(req);
    
    if (!user) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    res.json({
        success: true,
        message: 'Profile updated successfully',
        data: {
            user: {
                ...user,
                ...req.body
            }
        }
    });
});

// Mock get all quotations endpoint
app.get('/api/quotations', (req, res) => {
    const user = checkAuth(req);
    
    if (!user) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    
    // Return mock quotations
    res.json({
        success: true,
        data: {
            quotations: [
                {
                    id: 1,
                    quotation_number: 'SQ-2024-001',
                    customer_name: 'Test Customer 1',
                    system_capacity: 5.5,
                    grand_total: 85000,
                    status: 'approved',
                    created_at: '2024-01-15T10:30:00Z'
                },
                {
                    id: 2,
                    quotation_number: 'SQ-2024-002',
                    customer_name: 'Test Customer 2',
                    system_capacity: 3.2,
                    grand_total: 52000,
                    status: 'pending',
                    created_at: '2024-01-16T14:20:00Z'
                }
            ]
        }
    });
});

// Mock create quotation endpoint
app.post('/api/quotations', (req, res) => {
    const user = checkAuth(req);
    
    if (!user) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    
    // Return success with mock quotation ID
    const quotationId = Math.floor(Math.random() * 1000);
    res.json({
        success: true,
        message: 'Quotation created successfully',
        data: {
            quotation: {
                id: quotationId,
                quotation_number: `SQ-2024-${quotationId.toString().padStart(3, '0')}`,
                ...req.body,
                created_by: user.id,
                status: 'draft',
                created_at: new Date().toISOString()
            }
        }
    });
});

// Mock get single quotation endpoint
app.get('/api/quotations/:id', (req, res) => {
    const user = checkAuth(req);
    
    if (!user) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    
    // Return mock quotation data
    res.json({
        success: true,
        data: {
            quotation: {
                id: parseInt(req.params.id),
                quotation_number: 'SQ-2024-001',
                customer_name: 'Ishaq Rice Mills',
                contact_number: '0310-6259999',
                email: 'sanaullah.dogar@royalsolar.pk',
                address: 'Jhang',
                payment_method: 'Cash',
                system_type: 'On-Grid',
                system_capacity: 100.1,
                panel_type: 'SSOW Yingli N Type Bifacial Solar Panels',
                panel_quantity: 182,
                panel_price: 16500,
                inverter_type: 'SAJ',
                inverter_capacity: 125,
                inverter_price: 1250000,
                design_charges: 100000,
                pull_out_test: 110000,
                subtotal: 3003000,
                grand_total: 3003000,
                status: 'draft',
                components: [
                    {
                        description: 'WiFi, Dongle, SAJ Built in',
                        quantity: 1,
                        unitPrice: 35000
                    }
                ],
                created_by: user.id,
                created_at: new Date().toISOString()
            }
        }
    });
});

// Mock update quotation
app.put('/api/quotations/:id', (req, res) => {
    const user = checkAuth(req);
    
    if (!user) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    
    res.json({
        success: true,
        message: 'Quotation updated successfully',
        data: {
            quotation: {
                id: parseInt(req.params.id),
                ...req.body,
                updated_at: new Date().toISOString()
            }
        }
    });
});

// Mock update quotation status
app.patch('/api/quotations/:id/status', (req, res) => {
    const user = checkAuth(req);
    
    if (!user) {
        return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    
    const { status } = req.body;
    
    res.json({
        success: true,
        message: 'Quotation status updated successfully',
        data: {
            quotation: {
                id: parseInt(req.params.id),
                status: status,
                updated_at: new Date().toISOString()
            }
        }
    });
});

// Mock admin dashboard stats
app.get('/api/admin/dashboard/stats', (req, res) => {
    const user = checkAuth(req);
    
    if (!user || user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    
    res.json({
        success: true,
        data: {
            stats: {
                totalQuotations: 45,
                pendingQuotations: 12,
                approvedQuotations: 28,
                totalRevenue: 1250000,
                totalUsers: 15
            },
            recentQuotations: [
                {
                    quotation_number: 'SQ-2024-045',
                    customer_name: 'Recent Customer 1',
                    status: 'approved',
                    grand_total: 75000,
                    created_at: '2024-01-20T09:15:00Z'
                },
                {
                    quotation_number: 'SQ-2024-044',
                    customer_name: 'Recent Customer 2',
                    status: 'pending',
                    grand_total: 92000,
                    created_at: '2024-01-19T14:30:00Z'
                }
            ]
        }
    });
});

// Mock admin quotations endpoint
app.get('/api/admin/quotations', (req, res) => {
    const user = checkAuth(req);
    
    if (!user || user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    
    res.json({
        success: true,
        data: {
            quotations: [
                {
                    id: 1,
                    quotation_number: 'SQ-2024-001',
                    customer_name: 'Admin Customer 1',
                    system_capacity: 5.5,
                    grand_total: 85000,
                    status: 'approved',
                    created_at: '2024-01-15T10:30:00Z',
                    created_by_name: 'Test User'
                },
                {
                    id: 2,
                    quotation_number: 'SQ-2024-002',
                    customer_name: 'Admin Customer 2',
                    system_capacity: 3.2,
                    grand_total: 52000,
                    status: 'pending',
                    created_at: '2024-01-16T14:20:00Z',
                    created_by_name: 'Test User 2'
                }
            ],
            pagination: {
                currentPage: 1,
                totalPages: 5,
                totalQuotations: 45,
                hasNext: true,
                hasPrev: false
            }
        }
    });
});

// Mock admin users endpoint
app.get('/api/admin/users', (req, res) => {
    const user = checkAuth(req);
    
    if (!user || user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    
    res.json({
        success: true,
        data: {
            users: [
                {
                    id: 1,
                    name: 'Admin User',
                    email: 'admin@solar.com',
                    role: 'admin',
                    quotationCount: 25,
                    created_at: '2024-01-01T00:00:00Z'
                },
                {
                    id: 2,
                    name: 'Test User',
                    email: 'user@solar.com',
                    role: 'customer',
                    quotationCount: 8,
                    created_at: '2024-01-05T00:00:00Z'
                },
                {
                    id: 3,
                    name: 'Sales Agent',
                    email: 'sales@solar.com',
                    role: 'sales',
                    quotationCount: 12,
                    created_at: '2024-01-10T00:00:00Z'
                }
            ]
        }
    });
});

// Mock create user (admin)
app.post('/api/admin/users', (req, res) => {
    const user = checkAuth(req);
    
    if (!user || user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    
    const { name, email, password, role } = req.body;
    
    res.json({
        success: true,
        message: 'User created successfully',
        data: {
            user: {
                id: Math.floor(Math.random() * 1000),
                name,
                email,
                role,
                created_at: new Date().toISOString()
            }
        }
    });
});

// Mock update user (admin)
app.put('/api/admin/users/:id', (req, res) => {
    const user = checkAuth(req);
    
    if (!user || user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    
    res.json({
        success: true,
        message: 'User updated successfully',
        data: {
            user: {
                id: parseInt(req.params.id),
                ...req.body
            }
        }
    });
});

// Mock delete user (admin)
app.delete('/api/admin/users/:id', (req, res) => {
    const user = checkAuth(req);
    
    if (!user || user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    
    res.json({
        success: true,
        message: 'User deleted successfully'
    });
});

// Mock update quotation status (admin)
app.patch('/api/admin/quotations/:id/status', (req, res) => {
    const user = checkAuth(req);
    
    if (!user || user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    
    const { status } = req.body;
    
    res.json({
        success: true,
        message: 'Quotation status updated successfully',
        data: {
            quotation: {
                id: parseInt(req.params.id),
                quotation_number: 'SQ-2024-001',
                customer_name: 'Test Customer',
                status: status,
                updated_at: new Date().toISOString()
            }
        }
    });
});

// Mock reports endpoint
app.get('/api/admin/reports/quotations', (req, res) => {
    const user = checkAuth(req);
    
    if (!user || user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Admin access required' });
    }
    
    res.json({
        success: true,
        data: {
            quotationStats: [
                { status: 'draft', count: 5, total_revenue: 0 },
                { status: 'sent', count: 12, total_revenue: 0 },
                { status: 'approved', count: 28, total_revenue: 1250000 },
                { status: 'completed', count: 15, total_revenue: 850000 }
            ],
            monthlyStats: [
                { month: '2024-01', quotation_count: 45, monthly_revenue: 1250000 }
            ]
        }
    });
});

// ======== END OF MOCK API ROUTES ========

// Handle 404 errors
app.use('*', (req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Server Error:', error);
    res.status(500).json({ 
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? error.message : {}
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
    console.log(`📁 Frontend served from: ${path.join(__dirname, '../frontend')}`);
    console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`💡 Using Mock APIs - All features should work now`);
    console.log(`👤 Demo Accounts:`);
    console.log(`   Admin: admin@solar.com / admin123`);
    console.log(`   User:  user@solar.com / user123`);
});