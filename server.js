import express from 'express';
import pg from 'pg';
import cors from 'cors';

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

const pool = new pg.Pool({
  user: 'admin',
  host: 'localhost',
  database: 'aguadb',
  password: 'password123',
  port: 5432,
});

// --- INICIALIZACIÓN DE TABLAS (CORREGIDA PARA DOCKER) ---
const initDB = async () => {
  try {
    console.log("🔄 Reconfigurando estructura de base de datos...");
    
    // IMPORTANTE: Eliminamos las tablas para cambiar SERIAL por VARCHAR
    // Una vez que el sistema funcione, puedes comentar estas 2 líneas
    await pool.query(`DROP TABLE IF EXISTS pagos CASCADE;`);
    await pool.query(`DROP TABLE IF EXISTS usuarios CASCADE;`);

    // Crear tabla usuarios con ID de texto (VE-101)
    await pool.query(`
      CREATE TABLE usuarios (
        id VARCHAR(20) PRIMARY KEY, 
        nombre VARCHAR(100),
        manzana VARCHAR(20),
        consumo NUMERIC DEFAULT 0
      )
    `);
    
    // Crear tabla pagos con referencia a VARCHAR
    await pool.query(`
      CREATE TABLE pagos (
        id SERIAL PRIMARY KEY,
        usuario_id VARCHAR(20) REFERENCES usuarios(id),
        monto NUMERIC,
        metros NUMERIC,
        fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    console.log("✅ Tablas creadas con éxito: Soporte para IDs VE, CE, OX, CO, EN activo.");
  } catch (err) {
    console.error("❌ Error inicializando DB:", err);
  }
};
initDB();

// --- RUTAS DE USUARIOS ---

app.get('/users', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM usuarios ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/users', async (req, res) => {
  const { id, nombre, manzana, consumo } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO usuarios (id, nombre, manzana, consumo) VALUES ($1, $2, $3, $4) RETURNING *',
      [id, nombre, manzana, consumo || 0]
    );
    res.json(result.rows[0]);
  } catch (err) {
    // Error 23505 es ID duplicado en Postgres
    if (err.code === '23505') {
        res.status(400).json({ error: "El ID ya existe para otro usuario" });
    } else {
        res.status(500).json({ error: err.message });
    }
  }
});

app.put('/users/:id/lectura', async (req, res) => {
  const { id } = req.params;
  const { nuevo_consumo } = req.body;
  try {
    const result = await pool.query(
      'UPDATE usuarios SET consumo = $1 WHERE id = $2 RETURNING *',
      [nuevo_consumo, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- RUTAS DE PAGOS ---

app.get('/pagos', async (req, res) => {
  try {
    const query = `
      SELECT p.id, p.monto, p.metros, p.fecha, p.usuario_id, u.nombre, u.manzana 
      FROM pagos p
      JOIN usuarios u ON p.usuario_id = u.id
      ORDER BY p.fecha DESC
    `;
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/pagos/ultimo/:usuario_id', async (req, res) => {
  const { usuario_id } = req.params;
  try {
    const result = await pool.query(`
      SELECT * FROM pagos 
      WHERE usuario_id = $1 
      ORDER BY fecha DESC 
      LIMIT 1
    `, [usuario_id]);
    res.json(result.rows.length > 0 ? result.rows[0] : null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/pagar', async (req, res) => {
  const { usuario_id, monto, metros } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO pagos (usuario_id, monto, metros) VALUES ($1, $2, $3) RETURNING *',
      [usuario_id, monto, metros]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- RUTA DE DEUDORES ---

app.get('/deudores', async (req, res) => {
  try {
    const query = `
      SELECT u.id, u.nombre, u.manzana, 
             (SELECT MAX(fecha) FROM pagos WHERE usuario_id = u.id) as ultima_fecha
      FROM usuarios u
      WHERE NOT EXISTS (
          SELECT 1 FROM pagos p 
          WHERE p.usuario_id = u.id 
          AND EXTRACT(MONTH FROM p.fecha) = EXTRACT(MONTH FROM CURRENT_DATE)
          AND EXTRACT(YEAR FROM p.fecha) = EXTRACT(YEAR FROM CURRENT_DATE)
      )
      ORDER BY u.id ASC;
    `;
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(port, () => {
  console.log(`🚀 Servidor Backend corriendo en http://localhost:${port}`);
});