const express = require("express");
const router = express.Router();
const Post = require("../models/Post");
const auth = require("../middleware/authMiddleware");
const upload = require("../config/multer");

// CREATE POST ROUTE 👇
router.post("/create", auth, upload.single("image"), async (req, res) => {
  try {
    const post = await Post.create({
      image: req.file.filename,
      caption: req.body.caption,
      user: req.user.id,
    });

    res.redirect("/post/feed");
  } catch (err) {
    res.status(500).json({ message: "Error creating post" });
  }
});

//------------feed for page nation
router.get("/feed", auth, async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = 4;
  const skip = (page - 1) * limit;

  const posts = await Post.find()
    .populate("user", "username")
    .populate("comments.user", "username")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  // Send logged-in user ID to EJS
  res.render("feed", {
    posts,
    page,
    userId: req.user.id, // 👈 VERY IMPORTANT
  });
});

// ADD COMMENT
router.post("/comment/:id", auth, async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (!post) return res.redirect("/post/feed");

  post.comments.push({
    user: req.user.id,
    text: req.body.comment,
  });

  await post.save();

  res.redirect("/post/feed");
});

router.put("/update/:id", auth, async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (post.user.toString() !== req.user.id) {
    return res.status(403).json({ message: "Not allowed" });
  }

  post.caption = req.body.caption;
  await post.save();

  res.json(post);
});

router.get("/delete/:id", auth, async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (!post) return res.send("Post not found");

  // Check ownership
  if (post.user.toString() !== req.user.id) {
    return res.send("You are not allowed to delete this post");
  }

  await post.deleteOne();
  res.redirect("/post/feed");
});

module.exports = router;
