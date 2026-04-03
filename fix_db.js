const pool = require('./config/db');

const fixDB = async () => {
    try {
        console.log('🔄 Altering articles table...');

        // Change cover_image to TEXT
        await pool.query('ALTER TABLE articles ALTER COLUMN cover_image TYPE TEXT;');
        console.log('✅ Updated cover_image column to TEXT.');

        // Verify schema
        const res = await pool.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'articles';
        `);
        console.table(res.rows);

        process.exit(0);
    } catch (err) {
        console.error('❌ Error fixing DB:', err.message);
        process.exit(1);
    }
};

fixDB();
