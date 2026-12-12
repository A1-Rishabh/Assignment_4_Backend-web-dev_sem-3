
import express from 'express';
import { ObjectId } from 'mongodb';
import { getDb } from '../database/db.js';
import { auth } from '../middleware/auth.js';
import eventEmitter from '../events/events.js';

const router = express.Router();

// Apply authentication to all note routes
router.use(auth);

// Create a Note
router.post('/', async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        message: 'Title and content are required'
      });
    }

    const db = getDb();

    const newNote = {
      title,
      content,
      userId: new ObjectId(req.user.id),
      createdAt: new Date()
    };

    await db.collection('notes').insertOne(newNote);

    eventEmitter.emit('noteCreated', title);

    res.status(201).json({
      message: 'Note created successfully',
      note: newNote
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// Get All Notes of Logged-in User
router.get('/', async (req, res) => {
  try {
    const db = getDb();

    const notes = await db.collection('notes')
      .find({ userId: new ObjectId(req.user.id) })
      .toArray();

    res.json(notes);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// Update a Note
router.put('/:id', async (req, res) => {
  try {
    console.log("PUT Note ID:", req.params.id);

    const noteId = new ObjectId(req.params.id);
    const db = getDb();

    const result = await db.collection('notes').updateOne(
      {
        _id: noteId,
        userId: new ObjectId(req.user.id)
      },
      {
        $set: {
          title: req.body.title,
          content: req.body.content,
          updatedAt: new Date()
        }
      }
    );

    console.log("Matched Count:", result.matchedCount);

    if (result.matchedCount === 0) {
      return res.status(404).json({
        message: 'Note not found'
      });
    }

    res.json({
    message: 'Note updated successfully'
    });

  } catch (error) {
    console.log("Update Error:", error);

    res.status(500).json({
      message: error.message
    });
  }
});

// Delete a Note
router.delete('/:id', async (req, res) => {
  try {
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid note ID' });
    }

    const db = getDb();

    const result = await db.collection('notes').deleteOne({
      _id: new ObjectId(req.params.id),
      userId: new ObjectId(req.user.id)
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        message: 'Note not found'
      });
    }

    res.json({
      message: 'Note deleted successfully'
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

export default router;