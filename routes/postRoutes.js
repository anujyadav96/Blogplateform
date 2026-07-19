const express = require('express');
const db = require('../db');
const { requireAuth, requireAuthAPI } = require('../middleware/auth');

const router = express.Router();

function getPostWithComments(id) {
  const post = db.get('posts').find({ id }).value();
  if (!post) return null;
  const comments = db.get('comments').filter({ postId: id }).value();
  return { ...post, comments };
}

// ---------- WEB PAGES ----------

router.get('/', (req, res) => {
  const posts = db.get('posts').orderBy(['createdAt'], ['desc']).value();
  res.render('index', { posts, user: req.session.user });
});

router.get('/posts/new', requireAuth, (req, res) => {
  res.render('create', { user: req.session.user, error: null });
});

router.post('/posts', requireAuth, (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.render('create', { user: req.session.user, error: 'Title and content are required.' });
  }
  const newPost = {
    id: Date.now().toString(),
    title,
    content,
    authorId: req.session.user.id,
    authorName: req.session.user.username,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  db.get('posts').push(newPost).write();
  res.redirect('/posts/' + newPost.id);
});

router.get('/posts/:id', (req, res) => {
  const post = getPostWithComments(req.params.id);
  if (!post) return res.status(404).render('404');
  res.render('post', { post, user: req.session.user });
});

router.get('/posts/:id/edit', requireAuth, (req, res) => {
  const post = db.get('posts').find({ id: req.params.id }).value();
  if (!post) return res.status(404).render('404');
  if (post.authorId !== req.session.user.id) return res.status(403).send('Forbidden');
  res.render('edit', { post, user: req.session.user, error: null });
});

router.put('/posts/:id', requireAuth, (req, res) => {
  const post = db.get('posts').find({ id: req.params.id }).value();
  if (!post) return res.status(404).render('404');
  if (post.authorId !== req.session.user.id) return res.status(403).send('Forbidden');

  const { title, content } = req.body;
  db.get('posts')
    .find({ id: req.params.id })
    .assign({ title, content, updatedAt: new Date().toISOString() })
    .write();

  res.redirect('/posts/' + req.params.id);
});

router.delete('/posts/:id', requireAuth, (req, res) => {
  const post = db.get('posts').find({ id: req.params.id }).value();
  if (!post) return res.status(404).render('404');
  if (post.authorId !== req.session.user.id) return res.status(403).send('Forbidden');

  db.get('posts').remove({ id: req.params.id }).write();
  db.get('comments').remove({ postId: req.params.id }).write();

  res.redirect('/');
});

// ---------- REST API ----------

router.get('/api/posts', (req, res) => {
  const posts = db.get('posts').orderBy(['createdAt'], ['desc']).value();
  res.json(posts);
});

router.get('/api/posts/:id', (req, res) => {
  const post = getPostWithComments(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  res.json(post);
});

router.post('/api/posts', requireAuthAPI, (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: 'Title and content are required.' });
  }
  const newPost = {
    id: Date.now().toString(),
    title,
    content,
    authorId: req.session.user.id,
    authorName: req.session.user.username,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  db.get('posts').push(newPost).write();
  res.status(201).json(newPost);
});

router.put('/api/posts/:id', requireAuthAPI, (req, res) => {
  const post = db.get('posts').find({ id: req.params.id }).value();
  if (!post) return res.status(404).json({ error: 'Post not found' });
  if (post.authorId !== req.session.user.id) return res.status(403).json({ error: 'Forbidden' });

  const { title, content } = req.body;
  db.get('posts')
    .find({ id: req.params.id })
    .assign({
      title: title || post.title,
      content: content || post.content,
      updatedAt: new Date().toISOString()
    })
    .write();

  res.json(db.get('posts').find({ id: req.params.id }).value());
});

router.delete('/api/posts/:id', requireAuthAPI, (req, res) => {
  const post = db.get('posts').find({ id: req.params.id }).value();
  if (!post) return res.status(404).json({ error: 'Post not found' });
  if (post.authorId !== req.session.user.id) return res.status(403).json({ error: 'Forbidden' });

  db.get('posts').remove({ id: req.params.id }).write();
  db.get('comments').remove({ postId: req.params.id }).write();

  res.json({ message: 'Post deleted' });
});

module.exports = router;
