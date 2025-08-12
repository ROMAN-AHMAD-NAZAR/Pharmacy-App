const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = 4000;

// Middleware
app.use(cors());
app.use(express.json());

// SQLite DB setup - use environment variable for Electron or default path
const dbPath = process.env.DB_PATH || path.join(__dirname, 'pharmacy.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database.');
    // Create tables if they don't exist
    db.serialize(() => {
      db.run(`CREATE TABLE IF NOT EXISTS clients (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        contact TEXT,
        creditBalance REAL DEFAULT 0,
        totalPurchased REAL DEFAULT 0,
        lastPurchase TEXT
      )`);
      db.run(`CREATE TABLE IF NOT EXISTS suppliers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        company TEXT,
        contact TEXT,
        email TEXT,
        medicinesSupplied TEXT
      )`);
      db.run(`CREATE TABLE IF NOT EXISTS medicines (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        category TEXT,
        quantity INTEGER DEFAULT 0,
        expiryDate TEXT,
        buyingPrice REAL DEFAULT 0,
        sellingPrice REAL DEFAULT 0,
        barcode TEXT,
        supplier TEXT,
        composition TEXT,
        uses TEXT,
        sideEffects TEXT,
        imageUrl TEXT,
        manufacturer TEXT,
        excellentReview INTEGER DEFAULT 0,
        averageReview INTEGER DEFAULT 0,
        poorReview INTEGER DEFAULT 0
      )`);
      db.run(`CREATE TABLE IF NOT EXISTS sales (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        items TEXT NOT NULL,
        total REAL NOT NULL,
        paymentMethod TEXT NOT NULL,
        clientType TEXT NOT NULL,
        clientName TEXT,
        clientContact TEXT,
        subtotal REAL NOT NULL,
        discountPercentage REAL DEFAULT 0,
        discountAmount REAL DEFAULT 0,
        amountPaid REAL DEFAULT 0,
        change REAL DEFAULT 0,
        timestamp TEXT NOT NULL,
        clientId INTEGER,
        FOREIGN KEY (clientId) REFERENCES clients (id)
      )`);
    });
  }
});

// Health check
app.get('/', (req, res) => {
  res.send('Pharmacy backend is running!');
});

// --- MEDICINES ENDPOINTS ---
// Get all medicines
app.get('/api/medicines', (req, res) => {
  db.all('SELECT * FROM medicines', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});
// Add a medicine
app.post('/api/medicines', (req, res) => {
  const { name, category, quantity, expiryDate, buyingPrice, sellingPrice, barcode, supplier, composition, uses, sideEffects, imageUrl, manufacturer, excellentReview, averageReview, poorReview } = req.body;
  db.run(
    `INSERT INTO medicines (name, category, quantity, expiryDate, buyingPrice, sellingPrice, barcode, supplier, composition, uses, sideEffects, imageUrl, manufacturer, excellentReview, averageReview, poorReview)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [name, category, quantity || 0, expiryDate, buyingPrice || 0, sellingPrice || 0, barcode, supplier, composition, uses, sideEffects, imageUrl, manufacturer, excellentReview || 0, averageReview || 0, poorReview || 0],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID });
    }
  );
});
// Update a medicine
app.put('/api/medicines/:id', (req, res) => {
  const { name, category, quantity, expiryDate, buyingPrice, sellingPrice, barcode, supplier, composition, uses, sideEffects, imageUrl, manufacturer, excellentReview, averageReview, poorReview } = req.body;
  db.run(
    `UPDATE medicines SET name=?, category=?, quantity=?, expiryDate=?, buyingPrice=?, sellingPrice=?, barcode=?, supplier=?, composition=?, uses=?, sideEffects=?, imageUrl=?, manufacturer=?, excellentReview=?, averageReview=?, poorReview=? WHERE id=?`,
    [name, category, quantity, expiryDate, buyingPrice, sellingPrice, barcode, supplier, composition, uses, sideEffects, imageUrl, manufacturer, excellentReview, averageReview, poorReview, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ changes: this.changes });
    }
  );
});
// Delete a medicine
app.delete('/api/medicines/:id', (req, res) => {
  db.run('DELETE FROM medicines WHERE id=?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ changes: this.changes });
  });
});

// --- CLIENTS ENDPOINTS ---
// Get all clients
app.get('/api/clients', (req, res) => {
  db.all('SELECT * FROM clients', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});
// Add a client
app.post('/api/clients', (req, res) => {
  const { name, contact, creditBalance, totalPurchased, lastPurchase } = req.body;
  db.run(
    `INSERT INTO clients (name, contact, creditBalance, totalPurchased, lastPurchase)
     VALUES (?, ?, ?, ?, ?)`,
    [name, contact, creditBalance || 0, totalPurchased || 0, lastPurchase || new Date().toISOString().split('T')[0]],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID });
    }
  );
});
// Update a client
app.put('/api/clients/:id', (req, res) => {
  const { name, contact, creditBalance, totalPurchased, lastPurchase } = req.body;
  db.run(
    `UPDATE clients SET name=?, contact=?, creditBalance=?, totalPurchased=?, lastPurchase=? WHERE id=?`,
    [name, contact, creditBalance, totalPurchased, lastPurchase, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ changes: this.changes });
    }
  );
});
// Delete a client
app.delete('/api/clients/:id', (req, res) => {
  db.run('DELETE FROM clients WHERE id=?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ changes: this.changes });
  });
});

// --- SUPPLIERS ENDPOINTS ---
// Get all suppliers
app.get('/api/suppliers', (req, res) => {
  db.all('SELECT * FROM suppliers', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});
// Add a supplier
app.post('/api/suppliers', (req, res) => {
  const { name, company, contact, email, medicinesSupplied } = req.body;
  db.run(
    `INSERT INTO suppliers (name, company, contact, email, medicinesSupplied)
     VALUES (?, ?, ?, ?, ?)`,
    [name, company, contact, email, medicinesSupplied],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID });
    }
  );
});
// Update a supplier
app.put('/api/suppliers/:id', (req, res) => {
  const { name, company, contact, email, medicinesSupplied } = req.body;
  db.run(
    `UPDATE suppliers SET name=?, company=?, contact=?, email=?, medicinesSupplied=? WHERE id=?`,
    [name, company, contact, email, medicinesSupplied, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ changes: this.changes });
    }
  );
});
// Delete a supplier
app.delete('/api/suppliers/:id', (req, res) => {
  db.run('DELETE FROM suppliers WHERE id=?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ changes: this.changes });
  });
});

// --- SALES ENDPOINTS ---
// Get all sales
app.get('/api/sales', (req, res) => {
  db.all('SELECT * FROM sales ORDER BY timestamp DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Get sales by client ID
app.get('/api/sales/client/:clientId', (req, res) => {
  db.all('SELECT * FROM sales WHERE clientId = ? ORDER BY timestamp DESC', [req.params.clientId], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// Add a sale
app.post('/api/sales', (req, res) => {
  const { 
    date, 
    items, 
    total, 
    paymentMethod, 
    clientType, 
    clientName, 
    clientContact, 
    subtotal, 
    discountPercentage, 
    discountAmount, 
    amountPaid, 
    change, 
    timestamp,
    clientId 
  } = req.body;
  
  db.run(
    `INSERT INTO sales (date, items, total, paymentMethod, clientType, clientName, clientContact, subtotal, discountPercentage, discountAmount, amountPaid, change, timestamp, clientId)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      date, 
      JSON.stringify(items), 
      total, 
      paymentMethod, 
      clientType, 
      clientName, 
      clientContact, 
      subtotal, 
      discountPercentage || 0, 
      discountAmount || 0, 
      amountPaid || 0, 
      change || 0, 
      timestamp,
      clientId || null
    ],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      
      // If this is a regular customer, update their credit balance and total purchased
      if (clientId && clientType === 'regular') {
        const dueAmount = total - (amountPaid || 0);
        db.run(
          `UPDATE clients SET 
           creditBalance = creditBalance + ?, 
           totalPurchased = totalPurchased + ?, 
           lastPurchase = ? 
           WHERE id = ?`,
          [dueAmount, total, date, clientId],
          function (updateErr) {
            if (updateErr) console.error('Error updating client:', updateErr);
          }
        );
      }
      
      res.json({ id: this.lastID });
    }
  );
});

// Update a sale
app.put('/api/sales/:id', (req, res) => {
  const { 
    date, 
    items, 
    total, 
    paymentMethod, 
    clientType, 
    clientName, 
    clientContact, 
    subtotal, 
    discountPercentage, 
    discountAmount, 
    amountPaid, 
    change, 
    timestamp,
    clientId 
  } = req.body;
  
  db.run(
    `UPDATE sales SET date=?, items=?, total=?, paymentMethod=?, clientType=?, clientName=?, clientContact=?, subtotal=?, discountPercentage=?, discountAmount=?, amountPaid=?, change=?, timestamp=?, clientId=? WHERE id=?`,
    [
      date, 
      JSON.stringify(items), 
      total, 
      paymentMethod, 
      clientType, 
      clientName, 
      clientContact, 
      subtotal, 
      discountPercentage, 
      discountAmount, 
      amountPaid, 
      change, 
      timestamp,
      clientId,
      req.params.id
    ],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ changes: this.changes });
    }
  );
});

// Delete a sale
app.delete('/api/sales/:id', (req, res) => {
  db.run('DELETE FROM sales WHERE id=?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ changes: this.changes });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
}); 