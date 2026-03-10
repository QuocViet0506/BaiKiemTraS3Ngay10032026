const express = require('express');
const router = express.Router();
const User = require('../schemas/users');

// Create user
router.post('/', async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all users (query username includes) (exclude soft-deleted)
router.get('/', async (req, res) => {
  try {
    const { username } = req.query;
    const filter = { isDeleted: false };
    if (username) {
      filter.username = { $regex: username, $options: 'i' };
    }
    const users = await User.find(filter).populate('role');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user by id
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, isDeleted: false }).populate('role');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Soft delete user
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isDeleted: true }, { new: true });
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ message: 'User soft-deleted', user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Enable user
router.post('/enable', async (req, res) => {
  try {
    const { email, username } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase(), username, isDeleted: false });
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.status = true;
    await user.save();
    res.json({ message: 'User enabled', user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Disable user
router.post('/disable', async (req, res) => {
  try {
    const { email, username } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase(), username, isDeleted: false });
    if (!user) return res.status(404).json({ error: 'User not found' });
    user.status = false;
    await user.save();
    res.json({ message: 'User disabled', user });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
