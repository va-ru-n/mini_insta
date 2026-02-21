const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

// ================= REGISTER PAGE =================
router.get("/register", (req, res) => {
  res.render("register");
});

// ================= REGISTER LOGIC =================
router.post("/register", async (req, res) => {
  const { username, email, password } = req.body;

  const hashedPassword = await bcrypt.hash(password, 10);

  await User.create({
    username,
    email,
    password: hashedPassword,
  });

  // 🔥 Redirect to login instead of sending JSON
  res.redirect("/auth/login");
});

// ================= LOGIN PAGE =================
router.get("/login", (req, res) => {
  res.render("login");
});

// ================= LOGIN LOGIC =================
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  // If user not found
  if (!user) {
    return res.redirect("/auth/login");
  }

  const isMatch = await bcrypt.compare(password, user.password);

  // If password incorrect
  if (!isMatch) {
    return res.redirect("/auth/login");
  }

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });

  res.cookie("token", token);
  res.redirect("/post/feed");
});

// ================= LOGOUT =================
router.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.redirect("/auth/login");
});

module.exports = router;
