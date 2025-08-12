const express = require('express');
const fs = require('fs');
const csv = require('csv-parser');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const CSV_FILE = path.join(__dirname, 'medicines.csv');

// Helper to read CSV
function readMedicines() {
  return new Promise((resolve) => {
    const results = [];
    if (!fs.existsSync(CSV_FILE)) return resolve([]);
    fs.createReadStream(CSV_FILE)
      .pipe(csv())
      .on('data', (data) => results.push(data))
      .on('end', () => resolve(results));
  });
}

// Helper to write CSV
function writeMedicines(medicines) {
  if (!medicines.length) return Promise.resolve();
  const csvWriter = createCsvWriter({
    path: CSV_FILE,
    header: Object.keys(medicines[0]).map((key) => ({ id: key, title: key })),
  });
  return csvWriter.writeRecords(medicines);
}

// GET all medicines
app.get('/medicines', async (req, res) => {
  const medicines = await readMedicines();
  res.json(medicines);
});

// ADD a medicine
app.post('/medicines', async (req, res) => {
  const medicines = await readMedicines();
  medicines.push(req.body);
  await writeMedicines(medicines);
  res.json({ success: true });
});

// UPDATE a medicine
app.put('/medicines/:id', async (req, res) => {
  let medicines = await readMedicines();
  medicines = medicines.map((m) => (m.id === req.params.id ? { ...m, ...req.body } : m));
  await writeMedicines(medicines);
  res.json({ success: true });
});

// DELETE a medicine
app.delete('/medicines/:id', async (req, res) => {
  let medicines = await readMedicines();
  medicines = medicines.filter((m) => m.id !== req.params.id);
  await writeMedicines(medicines);
  res.json({ success: true });
});

app.listen(4000, () => console.log('API running on http://localhost:4000')); 