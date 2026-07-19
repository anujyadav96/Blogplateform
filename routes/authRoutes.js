const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../db');

const router = express.Router();

// ---------- WEB PAGES ----------

router.get('/register', (req, res) => {
  if (req.session.user) return res.redirect('/');
  res.render('register', { error: null });
});

router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/');
  res.render('login', { error: null });
});

router.post('/register', (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.render('register', { error: 'All fields are required.' });
  }

  const existing = db.get('users').find({ email }).value();
  if (existing) {
    return res.render('register', { error: 'Email already registered.' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const newUser = {
    id: Date.now().toString(),
    username,
    email,
    passwordHash,
    createdAt: new Date().toISOString()
  };
  db.get('users').push(newUser).write();

  req.session.user = { id: newUser.id, username: newUser.username, email: newUser.email };
  res.redirect('/');
});

router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.get('users').find({ email }).value();

  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.render('login', { error: 'Invalid email or password.' });
  }

  req.session.user = { id: user.id, username: user.username, email: user.email };
  res.redirect('/');
});

router.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

// ---------- REST API ----------

router.post('/api/auth/register', (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  const existing = db.get('users').find({ email }).value();
  if (existing) {
    return res.status(409).json({ error: 'Email already registered.' });
  }
  const passwordHash = bcrypt.hashSync(password, 10);
  const newUser = {
    id: Date.now().toString(),
    username,
    email,
    passwordHash,
    createdAt: new Date().toISOString()
  };
  db.get('users').push(newUser).write();
  req.session.user = { id: newUser.id, username: newUser.username, email: newUser.email };
  res.status(201).json({ id: newUser.id, username: newUser.username, email: newUser.email });
});

router.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.get('users').find({ email }).value();
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  req.session.user = { id: user.id, username: user.username, email: user.email };
  res.json({ id: user.id, username: user.username, email: user.email });
});

router.post('/api/auth/logout', (req, res) => {
  req.session.destroy(() => res.json({ message: 'Logged out' }));
});

module.exports = router;
