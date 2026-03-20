const mysql = require('mysql2');
require('dotenv').config();

// Usamos un Pool para manejar múltiples conexiones
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

module.exports = pool.promise();