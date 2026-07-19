// Redirect to login if not authenticated (for web pages)
function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  next();
}

// Return 401 JSON if not authenticated (for API routes)
function requireAuthAPI(req, res, next) {
  if (!req.session.user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  next();
}

module.exports = { requireAuth, requireAuthAPI };
