const express = require('express');
const router = express.Router();
// Assuming your 'models/feeds.js' file exports the Post model correctly.
const Post = require('../models/feeds');
const User = require('../models/user');
const ExpressError = require('../utils/ExpressError');
const catchAsync = require('../utils/catchAsync');
const { isAuthenticated } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Helper function to get the current user as author
const getCurrentAuthor = (req) => {
  if (req.user) {
    return req.user;
  }
  throw new ExpressError('Authentication required', 401);
};

// CREATE Part 1: Show the form to create a new post
router.get("/new", isAuthenticated, (req, res) => {
    res.render("posts/new", { show_nav_Footer: true });
});

// CREATE Part 2: Handle the form submission and save the new post
router.post("/", isAuthenticated, upload.single('imageUrl'), catchAsync(async (req, res) => {
  const { content, category, tags, title, postType } = req.body.post;

  // Validate required fields
  if (!content || content.trim().length === 0) {
    throw new ExpressError('Post content is required', 400);
  }

  // Get current user as author
  const author = getCurrentAuthor(req);

  const newPost = new Post({
    content,
    category,
    title,
    postType: postType || 'General Story', // Default to General Story if not specified
    tags: tags ? tags.split(",").map(tag => tag.trim()) : [],
    author: author._id
  });

  if (req.file) {
    newPost.imageUrl = req.file.path;
  }

  await newPost.save();

  res.redirect("/feeds"); // after saving, go back to feeds
}));


// GET: Display all posts on the main feed page
router.get("/", catchAsync(async (req, res) => {
    const posts = await Post.find({})
        .populate("author", "username profilePic email age location")
        .sort({ createdAt: -1 });

    console.log('📝 Posts loaded:', posts.length);
    if (posts.length > 0) {
        console.log('📝 Sample post author:', posts[0].author);
    }

    // ✅ temporary dummy friend suggestions
    const friends = [
        { username: "Sarah M.", avatar: "https://randomuser.me/api/portraits/women/1.jpg" },
        { username: "Alex R.", avatar: "https://randomuser.me/api/portraits/men/2.jpg" },
        { username: "Maria L.", avatar: "https://randomuser.me/api/portraits/women/3.jpg" },
        { username: "David K.", avatar: "https://randomuser.me/api/portraits/men/4.jpg" },
        { username: "Emma S.", avatar: "https://randomuser.me/api/portraits/women/5.jpg" },
    ];

    res.render("posts/feeds", { posts, friends, show_nav_Footer: true });
}));



// UPDATE Part 1: Show the form to edit a post
router.get("/:id/edit", isAuthenticated, catchAsync(async (req, res) => {
    const { id } = req.params;
    const post = await Post.findById(id);
    
    if (!post) {
        throw new ExpressError('Post not found', 404);
    }
    
    // Check if user owns the post
    if (!post.author.equals(req.user._id)) {
        throw new ExpressError('You can only edit your own posts', 403);
    }
    
    res.render("posts/edit", { post, show_nav_Footer: true });
}));

// UPDATE Part 2: Handle the form submission and update the post
router.put("/:id", isAuthenticated, upload.single('imageUrl'), catchAsync(async (req, res) => {
    const { id } = req.params;
    const post = await Post.findById(id);
    
    if (!post) {
        throw new ExpressError('Post not found', 404);
    }
    
    // Check if user owns the post
    if (!post.author.equals(req.user._id)) {
        throw new ExpressError('You can only edit your own posts', 403);
    }
    
    const updatedPost = await Post.findByIdAndUpdate(id, { ...req.body.post }, { new: true });

    if (req.file) {
        updatedPost.imageUrl = req.file.path;
        await updatedPost.save();
    }

    res.redirect("/feeds");
}));

// DELETE: Delete a specific post
router.delete("/:id", isAuthenticated, catchAsync(async (req, res) => {
    const { id } = req.params;
    const post = await Post.findById(id);
    
    if (!post) {
        throw new ExpressError('Post not found', 404);
    }
    
    // Check if user owns the post
    if (!post.author.equals(req.user._id)) {
        throw new ExpressError('You can only delete your own posts', 403);
    }
    
    await Post.findByIdAndDelete(id);
    res.redirect("/feeds");
}));

module.exports = router;