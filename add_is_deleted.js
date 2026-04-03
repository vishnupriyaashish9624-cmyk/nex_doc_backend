const pool = require('./config/db');

const addDeletedColumn = async () => {
    try {
        await pool.query('ALTER TABLE articles ADD COLUMN IF NOT EXISTS is_deleted BOOLEAN DEFAULT false;');
        console.log('✅ Successfully added is_deleted column to articles table.');
        process.exit(0);
    } catch (err) {
        console.error('❌ Error adding column:', err.message);
        process.exit(1);
    }
};

addDeletedColumn();
