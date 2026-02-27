const express = require('express');
const mongoose = require('mongoose');
const User = require('../models/User');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/', async (_req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/:id/cars', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user id' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const carsServiceUrl = process.env.CARS_SERVICE_URL || 'http://localhost:3002';
    const response = await fetch(`${carsServiceUrl}/cars/owner/${req.params.id}`);

    if (!response.ok) {
      return res.status(502).json({ message: 'Failed to fetch cars from cars-service' });
    }

    const cars = await response.json();
    res.json({ user, cars });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
