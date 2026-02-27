const dotenv = require('dotenv');
const express = require('express');
const connectDB = require('./config/db');
const carRoutes = require('./routes/cars');

dotenv.config();
connectDB();

const app = express();
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'cars-service' });
});

app.use('/cars', carRoutes);

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Cars service running on port ${PORT}`);
});
