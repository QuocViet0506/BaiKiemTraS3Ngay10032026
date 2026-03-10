const express = require('express');
const router = express.Router();
const Role = require('../schemas/roles');
const User = require('../schemas/users');

// Create role
router.post('/', async (req, res) => {
  try {
    const role = await Role.create(req.body);
    res.status(201).json(role);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all roles
router.get('/', async (req, res) => {
  try {
    const roles = await Role.find({ isDeleted: false });
    res.json(roles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get role by id
router.get('/:id', async (req, res) => {
  try {
    const role = await Role.findOne({ _id: req.params.id, isDeleted: false });
    if (!role) return res.status(404).json({ error: 'Role not found' });
    res.json(role);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Soft delete role
router.delete('/:id', async (req, res) => {
  try {
    const role = await Role.findByIdAndUpdate(req.params.id, { isDeleted: true }, { new: true });
    if (!role) return res.status(404).json({ error: 'Role not found' });
    res.json({ message: 'Role soft-deleted', role });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get users by role id
router.get('/:id/users', async (req, res) => {
  try {
    const roleId = req.params.id;
    const role = await Role.findOne({ _id: roleId, isDeleted: false });
    if (!role) return res.status(404).json({ error: 'Role not found' });

    const users = await User.find({ role: roleId, isDeleted: false }).populate('role');
    res.json(users);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
