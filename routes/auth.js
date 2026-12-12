
import express from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { getDb } from '../database/db.js';
import eventEmitter from '../events/events.js';

const router = express.Router();

// User Signup
router.post('/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        message: 'Please fill all fields'
      });
    }

    const db = getDb();

    const existingUser = await db.collection('users').findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: 'User already exists'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const role = email === process.env.ADMIN_EMAIL ? 'admin' : 'user';

    const newUser = {
      username,
      email,
      password: hashedPassword,
      role
    };

    await db.collection('users').insertOne(newUser);

    eventEmitter.emit('userRegistered', username);

    res.status(201).json({
      message: 'User registered successfully'
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// User Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Please enter email and password'
      });
    }

    const db = getDb();

    const user = await db.collection('users').findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        username: user.username,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    eventEmitter.emit('userLoggedIn', user.username);

    res.json({
      message: 'Login successful',
      token
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

export default router;