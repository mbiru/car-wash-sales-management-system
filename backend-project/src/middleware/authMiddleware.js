function requireAuth(req, res, next) {
  // Guard all protected API routes with the active session.
  if (!req.session || !req.session.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  next();
}

module.exports = requireAuth;
