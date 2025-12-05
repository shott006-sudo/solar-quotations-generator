const mysql = require('mysql2');
require('dotenv').config();

// MySQL configuration for your XAMPP MariaDB
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'solar_quotations',
    port: process.env.DB_PORT || 3307,
    // MariaDB connection settings
    charset: 'utf8mb4',
    timezone: 'local',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    connectTimeout: 10000,
    acquireTimeout: 10000
});

// Convert pool to use promises (async/await)
const promisePool = pool.promise();

// Test database connection
const testConnection = async () => {
    try {
        console.log('🔧 Connecting to MariaDB/MySQL...');
        const connection = await promisePool.getConnection();
        console.log('✅ MariaDB Database connected successfully on port 3307!');
        connection.release();
        
        // Create tables if they don't exist
        await createTables();
    } catch (error) {
        console.error('❌ Database connection failed:', error.message);
        console.log('💡 Make sure:');
        console.log('   1. Database "solar_quotations" exists');
        console.log('   2. MySQL is running on port 3307');
        console.log('   3. XAMPP MySQL service is started');
    }
};

// Create necessary tables
const createTables = async () => {
    try {
        // Users table
        await promisePool.execute(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                role ENUM('customer', 'admin', 'sales') DEFAULT 'customer',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        // Quotations table
        await promisePool.execute(`
            CREATE TABLE IF NOT EXISTS quotations (
                id INT AUTO_INCREMENT PRIMARY KEY,
                quotation_number VARCHAR(50) UNIQUE,
                customer_name VARCHAR(255) NOT NULL,
                contact_number VARCHAR(20),
                email VARCHAR(100),
                address TEXT,
                payment_method VARCHAR(50),
                system_type VARCHAR(50),
                system_capacity DECIMAL(10,2),
                panel_type VARCHAR(255),
                panel_quantity INT,
                panel_price DECIMAL(10,2),
                inverter_type VARCHAR(100),
                inverter_capacity DECIMAL(10,2),
                inverter_price DECIMAL(10,2),
                design_charges DECIMAL(10,2) DEFAULT 0,
                pull_out_test DECIMAL(10,2) DEFAULT 0,
                subtotal DECIMAL(10,2) DEFAULT 0,
                grand_total DECIMAL(10,2) DEFAULT 0,
                status ENUM('draft', 'sent', 'approved', 'rejected', 'completed') DEFAULT 'draft',
                components JSON,
                created_by INT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
            )
        `);

        console.log('✅ Database tables created successfully!');
        
        // Create a test user (optional)
        try {
            await promisePool.execute(
                'INSERT IGNORE INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
                ['Admin User', 'admin@solar.com', '$2a$10$exampleHashedPassword', 'admin']
            );
            console.log('✅ Test data inserted (if needed)');
        } catch (insertError) {
            // Ignore insert errors (likely duplicate)
        }
        
    } catch (error) {
        console.error('❌ Error creating tables:', error.message);
    }
};

// Export the promise pool and test function
module.exports = {
    pool: promisePool,
    testConnection
};