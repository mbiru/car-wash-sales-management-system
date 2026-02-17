function login(req, res) {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  if (
    username !== process.env.ADMIN_USERNAME ||
    password !== process.env.ADMIN_PASSWORD
  ) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  req.session.user = { username };

  return res.json({ message: "Login successful", user: req.session.user });
}

function logout(req, res) {
  req.session.destroy((error) => {
    if (error) {
      return res.status(500).json({ message: "Logout failed" });
    }

    res.clearCookie("connect.sid");
    return res.json({ message: "Logout successful" });
  });
}

function sessionStatus(req, res) {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ message: "No active session" });
  }

  return res.json({ user: req.session.user });
}

module.exports = {
  login,
  logout,
  sessionStatus,
};
