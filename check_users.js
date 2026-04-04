const pool = require('./config/db');
pool.query('SELECT id, name, email, role FROM users').then(res => {
    console.log(JSON.stringify(res.rows, null, 2));
    process.exit(0);
}).catch(err => {
    console.error(err);
    process.exit(1);
});
