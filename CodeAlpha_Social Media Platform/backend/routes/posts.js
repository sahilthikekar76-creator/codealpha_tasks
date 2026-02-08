import express from 'express';
import multer from 'multer';
import path from 'path';
import { auth } from '../middleware/auth.js';
import Post from '../models/Post.js';
import User from '../models/User.js';

const router = express.Router();

/* ================= MULTER CONFIG ================= */

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const isValid =
      allowed.test(path.extname(file.originalname).toLowerCase()) &&
      allowed.test(file.mimetype);

    isValid ? cb(null, true) : cb(new Error('Only image files allowed'));
  }
});

/* ================= ROUTES ================= */

// ✅ GET ALL POSTS
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ CREATE POST
router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    const { text } = req.body;
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : '';

    if (!text && !imageUrl) {
      return res.status(400).json({ error: 'Post cannot be empty' });
    }

    const post = await Post.create({
      text: text || '',
      imageUrl,
      author: req.user.username
    });

    await User.updateOne(
      { username: req.user.username },
      { $inc: { postsCount: 1 } }
    );

    res.status(201).json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ EDIT POST
router.put('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.author !== req.user.username)
      return res.status(403).json({ error: 'Unauthorized' });

    post.text = req.body.text;
    await post.save();

    res.json(post);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ DELETE POST
router.delete('/:id', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.author !== req.user.username)
      return res.status(403).json({ error: 'Unauthorized' });

    await post.deleteOne();

    await User.updateOne(
      { username: req.user.username },
      { $inc: { postsCount: -1 } }
    );

    res.json({ message: 'Post deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ LIKE / UNLIKE
router.post('/:id/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const user = req.user.username;
    const index = post.likes.indexOf(user);

    index === -1 ? post.likes.push(user) : post.likes.splice(index, 1);
    await post.save();

    res.json({ likes: post.likes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ COMMENT
router.post('/:id/comment', auth, async (req, res) => {
  try {
    if (!req.body.text)
      return res.status(400).json({ error: 'Comment required' });

    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found' });

    const comment = {
      username: req.user.username,
      text: req.body.text
    };

    post.comments.push(comment);
    await post.save();

    res.json(comment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;