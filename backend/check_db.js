const mysql = require('mysql2/promise');
const fs = require('fs');

async function check() {
    const pool = mysql.createPool({ host: 'localhost', user: 'root', password: '0993643838Jc', database: 'TiendaVideojuegos' });
    const [cols] = await pool.query("SHOW COLUMNS FROM Videojuegos");
    const [views] = await pool.query("SHOW FULL TABLES WHERE Table_type = 'VIEW'");
    const [sp_aplicar] = await pool.query("SHOW CREATE PROCEDURE sp_aplicar_descuento_categoria");
    const [sp_quitar] = await pool.query("SHOW CREATE PROCEDURE sp_quitar_descuento_categoria");
    
    fs.writeFileSync('C:\\Users\\jitaz\\.gemini\\db_info.txt', JSON.stringify({
        cols: cols.map(c => c.Field),
        views: views,
        sp_aplicar: sp_aplicar[0]['Create Procedure'] || sp_aplicar[0],
        sp_quitar: sp_quitar[0]['Create Procedure'] || sp_quitar[0]
    }, null, 2));

    process.exit(0);
}
check();
