try { require('dotenv').config({ path: require('path').join(__dirname, '../../.env') }); } catch {}

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { translatePhrase } = require('./translate');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
}));
app.use(express.json());

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please slow down.' },
});
app.use('/api/', limiter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', ts: new Date().toISOString() });
});

app.get('/api/translate', async (req, res) => {
  const phrase = (req.query.phrase || '').trim();
  if (!phrase || phrase.length > 500) {
    return res.status(400).json({ error: 'Invalid phrase' });
  }
  try {
    const words = await translatePhrase(phrase);
    res.json({ words });
  } catch (err) {
    console.error('translate error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Handspoken server running on port ${PORT}`);
});

module.exports = app;
