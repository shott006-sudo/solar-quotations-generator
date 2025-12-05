const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Simple test route
app.get('/api/test', (req, res) => {
    res.json({ 
        success: true, 
        message: 'Server is working!',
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

app.get('/appliance-calculator', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/appliance-calculator.html'));
});

app.get('/admin-dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/admin-dashboard.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 TEST Server is running on http://localhost:${PORT}`);
    console.log(`✅ Server started successfully without database`);
    console.log(`📁 Serving frontend files`);
});