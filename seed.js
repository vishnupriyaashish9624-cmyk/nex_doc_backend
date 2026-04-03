const pool = require('./config/db');
const bcrypt = require('bcryptjs');

const seed = async () => {
    try {
        // Create users table
        await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
        console.log('✅ Users table created.');

        // Create articles table
        await pool.query(`
      CREATE TABLE IF NOT EXISTS articles (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        content TEXT,
        cover_image TEXT,
        category VARCHAR(100),
        tags TEXT[],
        is_public BOOLEAN DEFAULT false,
        is_deleted BOOLEAN DEFAULT false,
        author_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
        console.log('✅ Articles table created.');

        // Check if admin already exists
        const existing = await pool.query("SELECT * FROM users WHERE email = 'admin@nexdoc.com'");
        if (existing.rows.length > 0) {
            console.log('ℹ️  Admin user already exists. Skipping seed.');
        } else {
            const hashedPassword = await bcrypt.hash('admin123', 10);
            await pool.query(
                "INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4)",
                ['Admin', 'admin@nexdoc.com', hashedPassword, 'admin']
            );
            console.log('✅ Default admin user created: admin@nexdoc.com / admin123');
        }

        process.exit(0);
    } catch (err) {
        console.error('❌ Seed error:', err.message);
        process.exit(1);
    }
};

seed();
