const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const networkInfo = require('./routes/networkInfo');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => res.json({ ok: true }));
app.use('/api', networkInfo);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API listening on ${port}`));

