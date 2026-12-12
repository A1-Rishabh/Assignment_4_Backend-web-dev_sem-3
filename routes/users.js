
import express from 'express';
import { getDb } from '../database/db.js';
import { auth, adminOnly } from '../middleware/auth.js';

const router = express.Router();

// Get Logged-in User Profile
router.get('/profile', auth, async (req, res) => {
  try {
    const db = getDb();

    const user = await db.collection('users').findOne(
      { _id: new (await import('mongodb')).ObjectId(req.user.id) },
      { projection: { password: 0 } }
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin: Get All Users
router.get('/admin/users', auth, adminOnly, async (req, res) => {
  try {
    const db = getDb();

    const users = await db.collection('users')
      .find({}, { projection: { password: 0 } })
      .toArray();

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;