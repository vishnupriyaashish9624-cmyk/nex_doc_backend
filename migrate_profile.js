const pool = require('./config/db');

const migrate = async () => {
    try {
        await pool.query(`
            ALTER TABLE users 
            ADD COLUMN IF NOT EXISTS job_title VARCHAR(100),
            ADD COLUMN IF NOT EXISTS contact_number VARCHAR(50),
            ADD COLUMN IF NOT EXISTS bio TEXT,
            ADD COLUMN IF NOT EXISTS index_for_search BOOLEAN DEFAULT true,
            ADD COLUMN IF NOT EXISTS share_usage_data BOOLEAN DEFAULT false;
        `);
        console.log('✅ Users table updated with new fields.');
        process.exit(0);
    } catch (err) {
        console.error('❌ Migration error:', err.message);
        process.exit(1);
    }
};

migrate();
