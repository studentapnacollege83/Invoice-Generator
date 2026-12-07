const bcrypt = require("bcryptjs");
const User = require("../models/User");

// GET /register
const getRegister = (req, res) => {
  res.render("auth/register");
};

// POST /register
const postRegister = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).send("All fields are required.");
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (existingUser) {
      return res.status(400).send("Email already registered.");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
    });

    res.redirect("/login");
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).send("Something went wrong.");
  }
};

// GET /login
const getLogin = (req, res) => {
  res.render("auth/login");
};

// POST /login
const postLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).send("Email and password are required.");
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!user) {
      return res.status(400).send("Invalid email or password.");
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(400).send("Invalid email or password.");
    }

    req.session.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    };

    res.redirect("/dashboard");
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).send("Something went wrong.");
  }
};

// POST /logout
const logout = (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      console.error("Logout error:", error);
      return res.status(500).send("Unable to logout.");
    }

    res.clearCookie("connect.sid");
    res.redirect("/login");
  });
};

module.exports = {
  getRegister,
  postRegister,
  getLogin,
  postLogin,
  logout,
};
