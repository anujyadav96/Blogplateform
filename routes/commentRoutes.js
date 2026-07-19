const express = require('express');
const db = require('../db');
const { requireAuth, requireAuthAPI } = require('../middleware/auth');

const router = express.Router();

// ---------- WEB PAGES ----------

router.post('/posts/:id/comments', requireAuth, (req, res) => {
  const post = db.get('posts').find({ id: req.params.id }).value();
  if (!post) return res.status(404).render('404');

  const { content } = req.body;
  if (content && content.trim()) {
    const newComment = {
      id: Date.now().toString(),
      postId: req.params.id,
      authorId: req.session.user.id,
      authorName: req.session.user.username,
      content: content.trim(),
      createdAt: new Date().toISOString()
    };
    db.get('comments').push(newComment).write();
  }
  res.redirect('/posts/' + req.params.id);
});

router.delete('/comments/:id', requireAuth, (req, res) => {
  const comment = db.get('comments').find({ id: req.params.id }).value();
  if (!comment) return res.status(404).render('404');
  if (comment.authorId !== req.session.user.id) return res.status(403).send('Forbidden');

  db.get('comments').remove({ id: req.params.id }).write();
  res.redirect('/posts/' + comment.postId);
});

// ---------- REST API ----------

router.get('/api/posts/:id/comments', (req, res) => {
  const comments = db.get('comments').filter({ postId: req.params.id }).value();
  res.json(comments);
});

router.post('/api/posts/:id/comments', requireAuthAPI, (req, res) => {
  const post = db.get('posts').find({ id: req.params.id }).value();
  if (!post) return res.status(404).json({ error: 'Post not found' });

  const { content } = req.body;
  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Comment content is required.' });
  }

  const newComment = {
    id: Date.now().toString(),
    postId: req.params.id,
    authorId: req.session.user.id,
    authorName: req.session.user.username,
    content: content.trim(),
    createdAt: new Date().toISOString()
  };
  db.get('comments').push(newComment).write();
  res.status(201).json(newComment);
});

router.delete('/api/comments/:id', requireAuthAPI, (req, res) => {
  const comment = db.get('comments').find({ id: req.params.id }).value();
  if (!comment) return res.status(404).json({ error: 'Comment not found' });
  if (comment.authorId !== req.session.user.id) return res.status(403).json({ error: 'Forbidden' });

  db.get('comments').remove({ id: req.params.id }).write();
  res.json({ message: 'Comment deleted' });
});

module.exports = router;
