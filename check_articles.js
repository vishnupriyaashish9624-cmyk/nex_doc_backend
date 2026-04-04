const pool = require('./config/db');
pool.query('SELECT id, title, author_id FROM articles WHERE is_deleted = false').then(res => {
    console.log(JSON.stringify(res.rows, null, 2));
    process.exit(0);
}).catch(err => {
    console.error(err);
    process.exit(1);
});
