const pool = require('./config/db');

const addAttachmentsColumn = async () => {
    try {
        console.log('🔄 Adding attachments column to articles table...');

        // Add attachments column as JSONB (to store array of objects with name, size, base64/url)
        await pool.query('ALTER TABLE articles ADD COLUMN IF NOT EXISTS attachments JSONB DEFAULT \'[]\';');
        console.log('✅ Added attachments column as JSONB.');

        // Verify schema
        const res = await pool.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'articles';
        `);
        console.table(res.rows);

        process.exit(0);
    } catch (err) {
        console.error('❌ Error updating DB:', err.message);
        process.exit(1);
    }
};

addAttachmentsColumn();
