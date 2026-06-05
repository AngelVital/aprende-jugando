const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const dbConfig = {
  host: process.env.DB_HOST || 'db',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'rootpassword',
  database: process.env.DB_NAME || 'flora_db',
  port: process.env.DB_PORT || 3306
};

let pool;

async function initDB() {
  try {
    pool = mysql.createPool(dbConfig);
    console.log('Conectado a MySQL');
  } catch (error) {
    console.error('Error conectando a MySQL:', error);
    process.exit(1);
  }
}

// POST /api/registro - Registrar usuario
app.post('/api/registro', async (req, res) => {
  try {
    const { nombre, password, edad, grado } = req.body;
    const clave = nombre.toLowerCase().replace(/\s+/g, '');
    
    const query = `
      INSERT INTO usuarios (clave, nombre, password, edad, grado, puntos, nivel, niveles)
      VALUES (?, ?, ?, ?, ?, 0, 1, '{}')
    `;
    
    await pool.query(query, [clave, nombre, password, edad, grado]);
    res.json({ success: true, message: 'Registro exitoso' });
  } catch (error) {
    console.error('Error en registro:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      res.status(400).json({ success: false, message: 'El usuario ya existe' });
    } else {
      res.status(500).json({ success: false, message: 'Error en el servidor' });
    }
  }
});

// POST /api/login - Iniciar sesión
app.post('/api/login', async (req, res) => {
  try {
    const { nombre, password } = req.body;
    const clave = nombre.toLowerCase().replace(/\s+/g, '');
    
    const query = 'SELECT * FROM usuarios WHERE clave = ?';
    const [rows] = await pool.query(query, [clave]);
    
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Usuario no registrado' });
    }
    
    const usuario = rows[0];
    if (usuario.password !== password) {
      return res.status(401).json({ success: false, message: 'Contraseña incorrecta' });
    }
    
    res.json({
      success: true,
      usuario: {
        nombre: usuario.nombre,
        password: usuario.password,
        edad: usuario.edad,
        grado: usuario.grado,
        puntos: usuario.puntos,
        nivel: usuario.nivel,
        niveles: usuario.niveles
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ success: false, message: 'Error en el servidor' });
  }
});

// GET /api/usuarios - Obtener tabla de puntuaciones
app.get('/api/usuarios', async (req, res) => {
  try {
    const query = 'SELECT nombre, puntos FROM usuarios ORDER BY puntos DESC LIMIT 20';
    const [rows] = await pool.query(query);
    res.json(rows);
  } catch (error) {
    console.error('Error obteniendo usuarios:', error);
    res.status(500).json({ success: false, message: 'Error en el servidor' });
  }
});

// PUT /api/usuarios/:clave - Actualizar puntos y niveles
app.put('/api/usuarios/:clave', async (req, res) => {
  try {
    const { clave } = req.params;
    const { puntos, nivel, niveles } = req.body;
    
    const query = `
      UPDATE usuarios 
      SET puntos = ?, nivel = ?, niveles = ?
      WHERE clave = ?
    `;
    
    await pool.query(query, [puntos, nivel, JSON.stringify(niveles), clave]);
    res.json({ success: true });
  } catch (error) {
    console.error('Error actualizando usuario:', error);
    res.status(500).json({ success: false, message: 'Error en el servidor' });
  }
});

// GET /api/usuarios/:clave - Obtener usuario por clave
app.get('/api/usuarios/:clave', async (req, res) => {
  try {
    const { clave } = req.params;
    const query = 'SELECT * FROM usuarios WHERE clave = ?';
    const [rows] = await pool.query(query, [clave]);
    
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Usuario no encontrado' });
    }
    
    const usuario = rows[0];
    res.json({
      success: true,
      usuario: {
        nombre: usuario.nombre,
        password: usuario.password,
        edad: usuario.edad,
        grado: usuario.grado,
        puntos: usuario.puntos,
        nivel: usuario.nivel,
        niveles: usuario.niveles
      }
    });
  } catch (error) {
    console.error('Error obteniendo usuario:', error);
    res.status(500).json({ success: false, message: 'Error en el servidor' });
  }
});

app.listen(3000, '0.0.0.0', () => {
  console.log('Servidor backend corriendo en puerto 3000');
});

initDB();
