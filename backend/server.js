const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

pool.getConnection()
  .then((connection) => {
    console.log('Connected to MySQL database');
    connection.release();
  })
  .catch((err) => {
    console.error('Error connecting to MySQL:', err);
  });

// Fetch model metrics
app.get('/api/model-metrics', async (req, res) => {
  const { model } = req.query;
  try {
    let query = 'SELECT model_name, availability, today_operation_hours, today_idle_hours, current_status FROM model_metrics';
    let params = [];
    if (model) {
      query += ' WHERE model_name = ?';
      params.push(model);
    }
    const [rows] = await pool.query(query, params);
    if (rows.length === 0) {
      return res.json({
        availability: 70,
        today_operation_hours: '05:00:00',
        today_idle_hours: '11:00:00',
        current_status: 'Running',
      });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('Error fetching model metrics:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Fetch active alerts
app.get('/api/alerts', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM alerts');
    res.json(rows);
  } catch (err) {
    console.error('Error fetching alerts:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Fetch historical alerts with date range filter
app.get('/api/historical-alerts', async (req, res) => {
  const { fromDate, toDate } = req.query;
  try {
    let query = 'SELECT * FROM historical_alerts';
    let params = [];
    if (fromDate && toDate) {
      query += ' WHERE raisedOn BETWEEN ? AND ?';
      params.push(`${fromDate} 00:00:00`, `${toDate} 23:59:59`);
    }
    console.log('Executing query:', query, 'with params:', params);
    const [rows] = await pool.query(query, params);
    console.log('Query result:', rows);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching historical alerts:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Fetch parameters
app.get('/api/parameters', async (req, res) => {
  const { asset } = req.query;
  try {
    let query = 'SELECT * FROM parameters';
    let params = [];
    if (asset) {
      query += ' WHERE asset = ?';
      params.push(asset);
    }
    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error('Error fetching parameters:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Fetch models
app.get('/api/models', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT name FROM models');
    res.json(rows.map(row => row.name));
  } catch (err) {
    console.error('Error fetching models:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add a new model
app.post('/api/models', async (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Model name is required' });
  }
  try {
    await pool.query('INSERT INTO models (name) VALUES (?)', [name]);
    res.status(201).json({ message: 'Model added successfully' });
  } catch (err) {
    console.error('Error adding model:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Fetch machines
app.get('/api/machines', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT name FROM machines');
    res.json(rows.map(row => row.name));
  } catch (err) {
    console.error('Error fetching machines:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add a new machine
app.post('/api/machines', async (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'Machine name is required' });
  }
  try {
    await pool.query('INSERT INTO machines (name) VALUES (?)', [name]);
    res.status(201).json({ message: 'Machine added successfully' });
  } catch (err) {
    console.error('Error adding machine:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Fetch plants
app.get('/api/plants', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT name, country, state FROM plants');
    res.json(rows);
  } catch (err) {
    console.error('Error fetching plants:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add a new plant
app.post('/api/plants', async (req, res) => {
  const { name, country, state } = req.body;
  if (!name || !country || !state) {
    return res.status(400).json({ error: 'Name, country, and state are required' });
  }
  try {
    await pool.query('INSERT INTO plants (name, country, state) VALUES (?, ?, ?)', [name, country, state]);
    res.status(201).json({ message: 'Plant added successfully' });
  } catch (err) {
    console.error('Error adding plant:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update a plant
app.put('/api/plants/:name', async (req, res) => {
  const { name: oldName } = req.params;
  const { name, country, state } = req.body;
  if (!name || !country || !state) {
    return res.status(400).json({ error: 'Name, country, and state are required' });
  }
  try {
    const [result] = await pool.query(
      'UPDATE plants SET name = ?, country = ?, state = ? WHERE name = ?',
      [name, country, state, oldName]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Plant not found' });
    }
    res.status(200).json({ message: 'Plant updated successfully' });
  } catch (err) {
    console.error('Error updating plant:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete a plant
app.delete('/api/plants/:name', async (req, res) => {
  const { name } = req.params;
  try {
    // Check if the plant is referenced in the assets table
    const [assetRows] = await pool.query('SELECT COUNT(*) as count FROM assets WHERE plant_name = ?', [name]);
    if (assetRows[0].count > 0) {
      return res.status(409).json({ error: 'Plant delete unsuccessful, referenced by asset' });
    }
    const [result] = await pool.query('DELETE FROM plants WHERE name = ?', [name]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Plant not found' });
    }
    res.status(200).json({ message: 'Plant deleted successfully' });
  } catch (err) {
    console.error('Error deleting plant:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Fetch assets
app.get('/api/assets', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, model_name, machine_name, plant_name FROM assets');
    const assets = rows.map(row => ({
      id: row.id,
      model: row.model_name,
      machine: row.machine_name,
      plant: row.plant_name,
    }));
    res.json(assets);
  } catch (err) {
    console.error('Error fetching assets:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add a new asset
app.post('/api/assets', async (req, res) => {
  const { model, machine, plant } = req.body;
  if (!model || !machine || !plant) {
    return res.status(400).json({ error: 'Model, machine, and plant are required' });
  }
  try {
    const [result] = await pool.query(
      'INSERT INTO assets (model_name, machine_name, plant_name) VALUES (?, ?, ?)',
      [model, machine, plant]
    );
    res.status(201).json({ message: 'Asset added successfully', id: result.insertId });
  } catch (err) {
    console.error('Error adding asset:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update an asset
app.put('/api/assets/:id', async (req, res) => {
  const { id } = req.params;
  const { model, machine, plant } = req.body;
  if (!model || !machine || !plant) {
    return res.status(400).json({ error: 'Model, machine, and plant are required' });
  }
  try {
    const [result] = await pool.query(
      'UPDATE assets SET model_name = ?, machine_name = ?, plant_name = ? WHERE id = ?',
      [model, machine, plant, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Asset not found' });
    }
    res.status(200).json({ message: 'Asset updated successfully' });
  } catch (err) {
    console.error('Error updating asset:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete an asset
app.delete('/api/assets/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query('DELETE FROM assets WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Asset not found' });
    }
    res.status(200).json({ message: 'Asset deleted successfully' });
  } catch (err) {
    console.error('Error deleting asset:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Fetch alert configurations
app.get('/api/alert-configs', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM alert_configs');
    res.json(rows);
  } catch (err) {
    console.error('Error fetching alert configurations:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update an alert configuration
app.put('/api/alert-configs/:id', async (req, res) => {
  const { id } = req.params;
  const { parameter, unit, enableAlert, testCondition, lowerLimit, upperLimit } = req.body;
  try {
    const [result] = await pool.query(
      'UPDATE alert_configs SET parameter = ?, unit = ?, enable_alert = ?, test_condition = ?, lower_limit = ?, upper_limit = ? WHERE id = ?',
      [parameter, unit, enableAlert, testCondition, lowerLimit, upperLimit, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Alert configuration not found' });
    }
    res.json({ message: 'Alert configuration updated successfully' });
  } catch (err) {
    console.error('Error updating alert configuration:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Fetch trend data
app.get('/api/trends', async (req, res) => {
  const { machine, parameter } = req.query;
  try {
    let query = 'SELECT timestamp, value FROM trends';
    let params = [];
    if (machine && parameter) {
      query += ' WHERE machine = ? AND parameter = ?';
      params.push(machine, parameter);
    }
    query += ' ORDER BY timestamp ASC';
    const [rows] = await pool.query(query, params);
    const formattedRows = rows.map(row => ({
      timestamp: new Date(row.timestamp).toLocaleTimeString(),
      value: row.value,
    }));
    res.json(formattedRows);
  } catch (err) {
    console.error('Error fetching trend data:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});