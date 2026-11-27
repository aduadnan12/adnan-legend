const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const defaultData = {
  aura: 10000,
  mood: { label: 'Unstoppable', color: '#ff6600', quote: 'Locked in. Nobody can ruin the momentum today.' },
  excuseCount: 1
};

function readDB() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify(defaultData, null, 2));
      return { ...defaultData };
    }
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  } catch (e) { return { ...defaultData }; }
}

function writeDB(data) { fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2)); }

app.get('/api/state', (req, res) => res.json(readDB()));
app.post('/api/aura', (req, res) => {
  const db = readDB();
  db.aura += Number(req.body.delta) || 0;
  writeDB(db);
  res.json({ aura: db.aura });
});
app.post('/api/mood', (req, res) => {
  const { label, color, quote } = req.body;
  const db = readDB();
  db.mood = { label, color, quote };
  writeDB(db);
  res.json({ mood: db.mood });
});
app.post('/api/excuse', (req, res) => {
  const db = readDB();
  db.excuseCount += 1;
  writeDB(db);
  res.json({ excuseCount: db.excuseCount });
});
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.listen(PORT, () => console.log(`Server live on port ${PORT}`));
