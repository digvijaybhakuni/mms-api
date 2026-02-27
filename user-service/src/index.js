const dotenv = require('dotenv');
const express = require('express');
const connectDB = require('./config/db');
const userRoutes = require('./routes/users');

dotenv.config();
connectDB();

const app = express();
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'user-service' });
});

app.use('/users', userRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`User service running on port ${PORT}`);
});
