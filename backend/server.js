const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const multer = require('multer');
const path = require('path'); 

const app = express();
app.use(cors());
app.use(express.json());

// --- AÑADIDO: CONFIGURACIÓN DE MULTER PARA SUBIR IMÁGENES ---
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/perfiles/') // Carpeta destino (Asegúrate de crearla)
    },
    filename: function (req, file, cb) {
        // Nombre único para evitar sobreescrituras
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Hacer la carpeta 'uploads' estática/pública para poder ver las imágenes desde React
app.use('/uploads', express.static('uploads'));
// -------------------------------------------------------------

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root', 
    password: '0993643838Jc', 
    database: 'TiendaVideojuegos',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

app.get('/api/test', (req, res) => {
    res.send("El servidor está respondiendo correctamente");
});

// --- RUTA DE CATEGORÍAS ---
app.get('/api/categorias', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT id_categoria, nombre FROM Categorias');
        res.json(rows);
    } catch (error) {
        console.error("Error en SQL:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// ==========================================
// RUTAS DE USUARIOS Y ROLES
// ==========================================
app.get('/api/usuarios', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM v_usuarios_activos');
        res.json(rows);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.get('/api/usuarios/clientes', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM v_clientes');
        res.json(rows);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.get('/api/usuarios/personal', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM v_personal_tienda');
        res.json(rows);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// --- RUTA DE REGISTRO MODIFICADA PARA ACEPTAR IMÁGENES ---
app.post('/api/usuarios/registro', upload.single('fotoPerfil'), async (req, res) => {
    // Al usar multer, los datos de texto están en req.body y el archivo en req.file
    const { nombre, apellidos, correo, password, id_rol } = req.body;
    const usernameCompleto = `${nombre} ${apellidos}`;
    
    // Si no se envía id_rol, asumimos que es un Cliente (ID 4)
    const roleId = id_rol || 4;

    // Si subió archivo, guardamos la ruta relativa. Si no, lo dejamos nulo.
    const rutaImagen = req.file ? `/uploads/perfiles/${req.file.filename}` : null;

    try {
        // Añadimos 'foto_perfil' al INSERT
        const query = `
            INSERT INTO Usuarios (username, email, password, id_rol, estado, foto_perfil) 
            VALUES (?, ?, ?, ?, 'Activo', ?)
        `;
        const [result] = await pool.query(query, [usernameCompleto, correo, password, roleId, rutaImagen]);
        
        res.status(201).json({ 
            message: "Usuario registrado exitosamente.",
            id_usuario: result.insertId,
            id_rol: roleId
        });
    } catch (error) {
        console.error("Error al registrar:", error.message);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ error: "El correo o usuario ya está en uso." });
        }
        res.status(500).json({ error: "Error interno del servidor." });
    }
});

app.put('/api/usuarios/suspender/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('CALL sp_suspender_usuario(?)', [id]);
        res.json({ message: "Usuario suspendido." });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/usuarios/avisar/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('UPDATE Usuarios SET avisos = COALESCE(avisos, 0) + 1 WHERE id_usuario = ?', [id]);
        res.json({ message: "Aviso registrado." });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// ==========================================
// RUTAS DE JUEGOS Y PROMOCIONES
// ==========================================
app.get('/api/juegos', async (req, res) => {
    try {
        const query = `
            SELECT 
                v.id_videojuego, 
                v.titulo, 
                c.nombre as categoria, 
                v.precio, 
                v.precio_original,
                v.stock, 
                v.url_imagen 
            FROM Videojuegos v 
            JOIN Categorias c ON v.id_categoria = c.id_categoria
        `;
        const [rows] = await pool.query(query);
        res.json(rows);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/juegos', async (req, res) => {
    const { titulo, id_categoria, precio, stock, url_imagen } = req.body;
    try {
        await pool.query('CALL sp_agregar_juego(?, ?, ?, ?, ?)', 
            [titulo, id_categoria, precio, stock, url_imagen || '']);
        res.json({ message: "Juego agregado." });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/juegos/descuento', async (req, res) => {
    const { id_categoria, porcentaje } = req.body;
    
    if (!id_categoria || !porcentaje) {
        return res.status(400).json({ error: "Faltan datos de categoría o porcentaje." });
    }

    try {
        await pool.query('CALL sp_aplicar_descuento_categoria(?, ?)', [id_categoria, porcentaje]);
        res.json({ message: "Descuento aplicado correctamente a la categoría." });
    } catch (error) { 
        console.error("Error al aplicar promo:", error.message);
        res.status(500).json({ error: error.message }); 
    }
});

app.put('/api/juegos/quitar-descuento', async (req, res) => {
    const { id_categoria } = req.body;
    
    if (!id_categoria) {
        return res.status(400).json({ error: "Falta seleccionar la categoría." });
    }

    try {
        await pool.query('CALL sp_quitar_descuento_categoria(?)', [id_categoria]);
        res.json({ message: "Descuento eliminado. Precios restaurados." });
    } catch (error) { 
        console.error("Error al quitar promo:", error.message);
        res.status(500).json({ error: error.message }); 
    }
});

app.put('/api/juegos/precio/:id', async (req, res) => {
    const { id } = req.params;
    const { precio } = req.body;
    try {
        const [result] = await pool.query('UPDATE Videojuegos SET precio = ? WHERE id_videojuego = ?', [precio, id]);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Juego no encontrado." });
        res.json({ message: "Precio actualizado." });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/juegos/:id', async (req, res) => {
    const { id } = req.params;
    const { titulo, id_categoria, precio, stock, url_imagen } = req.body;
    try {
        const query = `
            UPDATE Videojuegos 
            SET titulo = ?, id_categoria = ?, precio = ?, stock = ?, url_imagen = ?
            WHERE id_videojuego = ?
        `;
        const [result] = await pool.query(query, [titulo, id_categoria, precio, stock, url_imagen, id]);
        
        if (result.affectedRows === 0) return res.status(404).json({ message: "Juego no encontrado." });
        res.json({ message: "Juego actualizado correctamente." });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// ==========================================
// RUTA DE COMPRAS (CLIENTES)
// ==========================================
app.post('/api/comprar', async (req, res) => {
    const { id_usuario, id_videojuego } = req.body;

    try {
        await pool.query('CALL sp_registrar_compra(?, ?)', [id_usuario, id_videojuego]);
        res.status(200).json({ message: "Compra registrada exitosamente." });
    } catch (error) {
        console.error("Error en la compra:", error.message);
        if (error.sqlState === '45000') {
            return res.status(400).json({ error: error.message });
        }
        res.status(500).json({ error: "Error interno del servidor al procesar el pago." });
    }
});

app.get('/api/compras/:id_usuario', async (req, res) => {
    const { id_usuario } = req.params;
    try {
        const query = `
            SELECT c.id_compra, v.titulo as juego, c.fecha_compra, c.total, v.url_imagen
            FROM Compras c
            JOIN Videojuegos v ON c.id_videojuego = v.id_videojuego
            WHERE c.id_usuario = ?
            ORDER BY c.fecha_compra DESC
        `;
        const [rows] = await pool.query(query, [id_usuario]);
        res.json(rows);
    } catch (error) { 
        res.status(500).json({ error: error.message }); 
    }
});

app.get('/api/compras/total/:id_usuario', async (req, res) => {
    const { id_usuario } = req.params;
    try {
        const [rows] = await pool.query('SELECT fn_total_gastado_usuario(?) AS total', [id_usuario]);
        res.json(rows[0] ? rows[0].total : 0);
    } catch (error) { 
        res.status(500).json({ error: error.message }); 
    }
});

// ==========================================
// MÓDULO: HISTORIAL DE PROMOCIONES
// ==========================================
app.get('/api/promociones/historial', async (req, res) => {
    try {
        const query = `
            SELECT 
                hp.id_promo, 
                c.nombre AS categoria, 
                hp.porcentaje, 
                hp.fecha_aplicacion, 
                hp.estado 
            FROM Historial_Promociones hp
            JOIN Categorias c ON hp.id_categoria = c.id_categoria
            ORDER BY hp.fecha_aplicacion DESC
        `;
        const [rows] = await pool.query(query);
        res.json(rows);
    } catch (error) {
        console.error("Error al obtener promos:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// ==========================================
// MÓDULO: ESTADÍSTICAS REALES (ADMIN)
// ==========================================
app.get('/api/estadisticas', async (req, res) => {
    try {
        // 1. Total de ingresos y total de juegos vendidos
        const [[totales]] = await pool.query(`
            SELECT 
                SUM(v.precio) as ingresosTotales, 
                COUNT(c.id_compra) as juegosVendidos 
            FROM Compras c
            JOIN Videojuegos v ON c.id_videojuego = v.id_videojuego
        `);

        // 2. Contar clientes registrados (Rol = 4 que es Cliente en tu registro)
        const [[usuarios]] = await pool.query(`
            SELECT COUNT(*) as totalUsuarios FROM Usuarios WHERE id_rol = 4
        `);

        // 3. Ventas agrupadas por Categoría (Para las barras verticales)
        const [categorias] = await pool.query(`
            SELECT cat.nombre as categoria, COUNT(c.id_compra) as ventas
            FROM Compras c
            JOIN Videojuegos v ON c.id_videojuego = v.id_videojuego
            JOIN Categorias cat ON v.id_categoria = cat.id_categoria
            GROUP BY cat.nombre
            ORDER BY ventas DESC
            LIMIT 5
        `);

        // 4. Top 5 Juegos más vendidos (Para las barras horizontales)
        const [top] = await pool.query(`
            SELECT v.titulo as nombre, COUNT(c.id_compra) as ventas
            FROM Compras c
            JOIN Videojuegos v ON c.id_videojuego = v.id_videojuego
            GROUP BY v.titulo
            ORDER BY ventas DESC
            LIMIT 5
        `);

        // 5. NUEVO: Total de Juegos en el Catálogo
        const [[juegos]] = await pool.query(`
            SELECT COUNT(*) as totalJuegos FROM Videojuegos
        `);

        // 6. NUEVO: Últimas 5 ventas para la tabla del Dashboard
        const [ultimasVentas] = await pool.query(`
            SELECT 
                c.id_compra, 
                u.email as cliente, 
                v.titulo as juego, 
                c.fecha_compra, 
                v.precio as total
            FROM Compras c
            JOIN Usuarios u ON c.id_usuario = u.id_usuario
            JOIN Videojuegos v ON c.id_videojuego = v.id_videojuego
            ORDER BY c.fecha_compra DESC
            LIMIT 5
        `);

        // Enviamos todo empaquetado a React
        res.json({
            ingresosTotales: totales.ingresosTotales || 0,
            juegosVendidos: totales.juegosVendidos || 0,
            totalUsuarios: usuarios.totalUsuarios || 0,
            ventasPorCategoria: categorias,
            topProductos: top,
            totalJuegos: juegos.totalJuegos || 0,
            ultimasVentas: ultimasVentas
        });
    } catch (error) {
        console.error("Error en módulo estadísticas:", error.message);
        res.status(500).json({ error: error.message });
    }
});

// ==========================================
// MÓDULO: HISTORIAL / AUDITORÍA
// ==========================================
app.get('/api/historial', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM Auditoria_Log ORDER BY fecha_accion DESC LIMIT 50');
        res.json(rows);
    } catch (error) {
        console.error("Error al obtener historial:", error.message);
        res.status(500).json({ error: error.message });
    }
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`🚀 Servidor G-STORE activo en http://localhost:${PORT}`);
});