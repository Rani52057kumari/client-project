const express = require("express");
const router = express.Router();
const Blog = require("../models/blog.js");
const Contact = require("../models/contact.js");
const ExpressError = require("../utils/ExpressError.js");
const wrapAsync = require("../utils/wrapAsync.js");
const { commentSchema } = require("../schema.js");

// Middleware for validation
const validateComment = (req, res, next) => {
  const { error } = commentSchema.validate(req.body);
  if (error) {
    const msg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, msg);
  } else {
    next();
  }
};

// Check if user is logged in
const isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.flash("error", "Please login first!");
    return res.redirect("/login");
  }
  next();
};

// ===================== CONTACT FORM =====================

// Contact form page
router.get("/contact", (req, res) => {
  res.render("contact/contactForm.ejs");
});

// Submit contact form
router.post(
  "/contact",
  wrapAsync(async (req, res) => {
    const { name, email, phone, subject, message, category } = req.body;

    // Basic validation
    if (!name || !email || !subject || !message) {
      throw new ExpressError(400, "All fields are required!");
    }

    const contact = new Contact({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone ? phone.trim() : "",
      subject: subject.trim(),
      message: message.trim(),
      category: category || "General",
    });

    await contact.save();
    req.flash("success", "Your message has been sent successfully!");
    res.redirect("/");
  })
);

// ===================== BLOG =====================

// Get all published blogs
router.get(
  "/blogs",
  wrapAsync(async (req, res) => {
    const { search, category, page = 1 } = req.query;
    let query = { status: "Published" };

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { excerpt: { $regex: search, $options: "i" } },
        { content: { $regex: search, $options: "i" } },
      ];
    }

    if (category) {
      query.category = category;
    }

    const pageSize = 6;
    const skip = (page - 1) * pageSize;

    const blogs = await Blog.find(query)
      .populate("author", "name")
      .skip(skip)
      .limit(pageSize)
      .sort({ createdAt: -1 });

    const totalBlogs = await Blog.countDocuments(query);
    const totalPages = Math.ceil(totalBlogs / pageSize);

    // Get featured blogs
    const featuredBlogs = await Blog.find({
      status: "Published",
      isFeatured: true,
    })
      .populate("author", "name")
      .limit(3)
      .sort({ createdAt: -1 });

    const categories = [
      "Health Tips",
      "Medicine Info",
      "Wellness",
      "Disease Prevention",
      "Nutrition",
      "Fitness",
      "Mental Health",
      "Others",
    ];

    res.render("blogs/blogList.ejs", {
      blogs,
      featuredBlogs,
      search: search || "",
      category: category || "",
      categories,
      currentPage: parseInt(page),
      totalPages,
      totalBlogs,
    });
  })
);

// View blog details
router.get(
  "/blogs/:slug",
  wrapAsync(async (req, res) => {
    const blog = await Blog.findOne({ slug: req.params.slug })
      .populate("author", "name email")
      .populate("comments.user", "name");

    if (!blog || blog.status !== "Published") {
      throw new ExpressError(404, "Blog not found!");
    }

    // Increment view count
    blog.views = (blog.views || 0) + 1;
    await blog.save();

    // Get related blogs
    const relatedBlogs = await Blog.find({
      status: "Published",
      category: blog.category,
      _id: { $ne: blog._id },
    })
      .populate("author", "name")
      .limit(3);

    res.render("blogs/blogDetail.ejs", {
      blog,
      relatedBlogs,
    });
  })
);

// Add comment on blog
router.post(
  "/blogs/:slug/comment",
  isLoggedIn,
  validateComment,
  wrapAsync(async (req, res) => {
    const blog = await Blog.findOne({ slug: req.params.slug });
    if (!blog) {
      throw new ExpressError(404, "Blog not found!");
    }

    const { comment, rating } = req.body.comment;

    const newComment = {
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      comment,
      rating: rating || 0,
      isApproved: false, // Needs admin approval
    };

    blog.comments.push(newComment);
    await blog.save();

    req.flash("success", "Comment posted! It will appear after admin approval.");
    res.redirect(`/blogs/${blog.slug}`);
  })
);

// Delete own comment on blog
router.delete(
  "/blogs/:slug/comment/:commentId",
  isLoggedIn,
  wrapAsync(async (req, res) => {
    const { slug, commentId } = req.params;

    const blog = await Blog.findOne({ slug });
    if (!blog) {
      throw new ExpressError(404, "Blog not found!");
    }

    const commentIndex = blog.comments.findIndex(
      (c) => c._id.toString() === commentId
    );

    if (commentIndex === -1) {
      throw new ExpressError(404, "Comment not found!");
    }

    // Check if user is comment author
    if (
      blog.comments[commentIndex].user.toString() !== req.user._id.toString()
    ) {
      throw new ExpressError(403, "You can only delete your own comments!");
    }

    blog.comments.splice(commentIndex, 1);
    await blog.save();

    req.flash("success", "Comment deleted successfully!");
    res.redirect(`/blogs/${slug}`);
  })
);

module.exports = router;
