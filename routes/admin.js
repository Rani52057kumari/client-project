const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const Medicine = require("../models/medicine.js");
const Contact = require("../models/contact.js");
const Blog = require("../models/blog.js");
const ExpressError = require("../utils/ExpressError.js");
const wrapAsync = require("../utils/wrapAsync.js");

// Middleware: Check if admin
const isAdmin = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.flash("error", "Please login first!");
    return res.redirect("/login");
  }
  if (!req.user.isAdmin) {
    req.flash("error", "Admin access required!");
    return res.redirect("/");
  }
  next();
};

// ===================== DASHBOARD =====================

// Main Admin Dashboard
router.get(
  "/admin",
  isAdmin,
  wrapAsync(async (req, res) => {
    const totalUsers = await User.countDocuments({});
    const totalMedicines = await Medicine.countDocuments({});
    const totalBlogs = await Blog.countDocuments({});
    const totalContacts = await Contact.countDocuments({});
    const unreadContacts = await Contact.countDocuments({ isRead: false });
    const blockedUsers = await User.countDocuments({ isBlocked: true });

    // Recent activities
    const recentUsers = await User.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .select("name email createdAt");

    const recentContacts = await Contact.find({})
      .sort({ createdAt: -1 })
      .limit(5);

    const recentMedicines = await Medicine.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .select("name price stock");

    res.render("admin/dashboard.ejs", {
      totalUsers,
      totalMedicines,
      totalBlogs,
      totalContacts,
      unreadContacts,
      blockedUsers,
      recentUsers,
      recentContacts,
      recentMedicines,
    });
  })
);

// ===================== USER MANAGEMENT =====================

// Get all users
router.get(
  "/admin/users",
  isAdmin,
  wrapAsync(async (req, res) => {
    const { search, status, page = 1 } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    if (status === "blocked") {
      query.isBlocked = true;
    } else if (status === "active") {
      query.isBlocked = false;
    }

    const pageSize = 10;
    const skip = (page - 1) * pageSize;

    const users = await User.find(query)
      .select("-salt -hash -attempts -expireAfter")
      .skip(skip)
      .limit(pageSize)
      .sort({ createdAt: -1 });

    const totalUsers = await User.countDocuments(query);
    const totalPages = Math.ceil(totalUsers / pageSize);

    res.render("admin/users.ejs", {
      users,
      search: search || "",
      status: status || "",
      currentPage: parseInt(page),
      totalPages,
      totalUsers,
    });
  })
);

// View user details
router.get(
  "/admin/users/:id",
  isAdmin,
  wrapAsync(async (req, res) => {
    const user = await User.findById(req.params.id).select(
      "-salt -hash -attempts"
    );
    if (!user) {
      throw new ExpressError(404, "User not found!");
    }
    res.render("admin/userDetail.ejs", { user });
  })
);

// Block/Unblock user
router.put(
  "/admin/users/:id/block",
  isAdmin,
  wrapAsync(async (req, res) => {
    const user = await User.findById(req.params.id);
    if (!user) {
      throw new ExpressError(404, "User not found!");
    }
    user.isBlocked = !user.isBlocked;
    await user.save();
    req.flash(
      "success",
      `User ${user.isBlocked ? "blocked" : "unblocked"} successfully!`
    );
    res.redirect(`/admin/users/${user._id}`);
  })
);

// Edit user
router.put(
  "/admin/users/:id/edit",
  isAdmin,
  wrapAsync(async (req, res) => {
    const { name, email, phone, address } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, phone, address },
      { new: true, runValidators: true }
    );
    req.flash("success", "User updated successfully!");
    res.redirect(`/admin/users/${user._id}`);
  })
);

// Delete user
router.delete(
  "/admin/users/:id",
  isAdmin,
  wrapAsync(async (req, res) => {
    await User.findByIdAndDelete(req.params.id);
    req.flash("success", "User deleted successfully!");
    res.redirect("/admin/users");
  })
);

// ===================== CONTACT FORM MANAGEMENT =====================

// Get all contact submissions
router.get(
  "/admin/contacts",
  isAdmin,
  wrapAsync(async (req, res) => {
    const { status, category, page = 1 } = req.query;
    let query = {};

    if (status) {
      query.status = status;
    }
    if (category) {
      query.category = category;
    }

    const pageSize = 10;
    const skip = (page - 1) * pageSize;

    const contacts = await Contact.find(query)
      .skip(skip)
      .limit(pageSize)
      .sort({ createdAt: -1 });

    const totalContacts = await Contact.countDocuments(query);
    const totalPages = Math.ceil(totalContacts / pageSize);
    const unreadCount = await Contact.countDocuments({ isRead: false });

    res.render("admin/contacts.ejs", {
      contacts,
      status: status || "",
      category: category || "",
      currentPage: parseInt(page),
      totalPages,
      totalContacts,
      unreadCount,
    });
  })
);

// View contact details
router.get(
  "/admin/contacts/:id",
  isAdmin,
  wrapAsync(async (req, res) => {
    const contact = await Contact.findById(req.params.id).populate(
      "respondedBy",
      "name email"
    );
    if (!contact) {
      throw new ExpressError(404, "Contact not found!");
    }

    // Mark as read
    if (!contact.isRead) {
      contact.isRead = true;
      await contact.save();
    }

    res.render("admin/contactDetail.ejs", { contact });
  })
);

// Respond to contact
router.put(
  "/admin/contacts/:id/respond",
  isAdmin,
  wrapAsync(async (req, res) => {
    const { response, status } = req.body;
    const contact = await Contact.findByIdAndUpdate(
      req.params.id,
      {
        response,
        status,
        respondedBy: req.user._id,
        respondedAt: new Date(),
      },
      { new: true }
    );
    req.flash("success", "Response sent successfully!");
    res.redirect(`/admin/contacts/${contact._id}`);
  })
);

// Mark as read/unread
router.put(
  "/admin/contacts/:id/toggle-read",
  isAdmin,
  wrapAsync(async (req, res) => {
    const contact = await Contact.findById(req.params.id);
    contact.isRead = !contact.isRead;
    await contact.save();
    res.json({ success: true, isRead: contact.isRead });
  })
);

// Delete contact
router.delete(
  "/admin/contacts/:id",
  isAdmin,
  wrapAsync(async (req, res) => {
    await Contact.findByIdAndDelete(req.params.id);
    req.flash("success", "Contact deleted successfully!");
    res.redirect("/admin/contacts");
  })
);

// ===================== MEDICINE MANAGEMENT (Enhanced) =====================

// Get all medicines (admin view)
router.get(
  "/admin/medicines",
  isAdmin,
  wrapAsync(async (req, res) => {
    const { search, category, page = 1 } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { genericName: { $regex: search, $options: "i" } },
      ];
    }
    if (category) {
      query.category = category;
    }

    const pageSize = 10;
    const skip = (page - 1) * pageSize;

    const medicines = await Medicine.find(query)
      .skip(skip)
      .limit(pageSize)
      .sort({ createdAt: -1 });

    const totalMedicines = await Medicine.countDocuments(query);
    const totalPages = Math.ceil(totalMedicines / pageSize);

    const categories = [
      "Pain Relief",
      "Cold & Flu",
      "Antibiotics",
      "Vitamins",
      "Digestive",
      "Skin Care",
      "Diabetes",
      "Blood Pressure",
      "Allergy",
      "Others",
    ];

    res.render("admin/adminMedicines.ejs", {
      medicines,
      search: search || "",
      category: category || "",
      categories,
      currentPage: parseInt(page),
      totalPages,
      totalMedicines,
    });
  })
);

// View medicine with all comments
router.get(
  "/admin/medicines/:id/view",
  isAdmin,
  wrapAsync(async (req, res) => {
    const medicine = await Medicine.findById(req.params.id).populate(
      "comments.user"
    );
    if (!medicine) {
      throw new ExpressError(404, "Medicine not found!");
    }
    res.render("admin/medicineDetailAdmin.ejs", { medicine });
  })
);

// Approve/Reject comment
router.put(
  "/admin/medicines/:id/comment/:commentId/approve",
  isAdmin,
  wrapAsync(async (req, res) => {
    const { id, commentId } = req.params;
    const medicine = await Medicine.findById(id);

    const comment = medicine.comments.id(commentId);
    if (!comment) {
      throw new ExpressError(404, "Comment not found!");
    }

    comment.isApproved = !comment.isApproved;
    await medicine.save();

    req.flash("success", "Comment updated successfully!");
    res.redirect(`/admin/medicines/${id}/view`);
  })
);

// Delete medicine comment
router.delete(
  "/admin/medicines/:id/comment/:commentId",
  isAdmin,
  wrapAsync(async (req, res) => {
    const { id, commentId } = req.params;
    const medicine = await Medicine.findById(id);

    medicine.comments = medicine.comments.filter(
      (c) => c._id.toString() !== commentId
    );
    await medicine.save();

    req.flash("success", "Comment deleted successfully!");
    res.redirect(`/admin/medicines/${id}/view`);
  })
);

// ===================== BLOG MANAGEMENT =====================

// Get all blogs
router.get(
  "/admin/blogs",
  isAdmin,
  wrapAsync(async (req, res) => {
    const { search, status, category, page = 1 } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { excerpt: { $regex: search, $options: "i" } },
      ];
    }
    if (status) {
      query.status = status;
    }
    if (category) {
      query.category = category;
    }

    const pageSize = 10;
    const skip = (page - 1) * pageSize;

    const blogs = await Blog.find(query)
      .populate("author", "name email")
      .skip(skip)
      .limit(pageSize)
      .sort({ createdAt: -1 });

    const totalBlogs = await Blog.countDocuments(query);
    const totalPages = Math.ceil(totalBlogs / pageSize);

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

    res.render("admin/blogs.ejs", {
      blogs,
      search: search || "",
      status: status || "",
      category: category || "",
      categories,
      currentPage: parseInt(page),
      totalPages,
      totalBlogs,
    });
  })
);

// View blog with comments
router.get(
  "/admin/blogs/:id/view",
  isAdmin,
  wrapAsync(async (req, res) => {
    const blog = await Blog.findById(req.params.id)
      .populate("author", "name email")
      .populate("comments.user");

    if (!blog) {
      throw new ExpressError(404, "Blog not found!");
    }
    res.render("admin/blogDetailAdmin.ejs", { blog });
  })
);

// Edit blog
router.get(
  "/admin/blogs/:id/edit",
  isAdmin,
  wrapAsync(async (req, res) => {
    const blog = await Blog.findById(req.params.id);
    if (!blog) {
      throw new ExpressError(404, "Blog not found!");
    }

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

    res.render("admin/editBlog.ejs", { blog, categories });
  })
);

// Update blog
router.put(
  "/admin/blogs/:id",
  isAdmin,
  wrapAsync(async (req, res) => {
    const { title, category, image, excerpt, content, tags, status, isFeatured } = req.body;

    const blog = await Blog.findByIdAndUpdate(
      req.params.id,
      {
        title,
        category,
        image,
        excerpt,
        content,
        tags: tags ? tags.split(",").map((t) => t.trim()) : [],
        status,
        isFeatured: isFeatured === "on",
        updatedAt: new Date(),
      },
      { new: true }
    );

    req.flash("success", "Blog updated successfully!");
    res.redirect(`/admin/blogs/${blog._id}/view`);
  })
);

// Create new blog form
router.get("/admin/blogs/new", isAdmin, (req, res) => {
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
  res.render("admin/newBlog.ejs", { categories });
});

// Create new blog
router.post(
  "/admin/blogs",
  isAdmin,
  wrapAsync(async (req, res) => {
    const { title, category, image, excerpt, content, tags, status } = req.body;

    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-")
      .replace(/-+/g, "-");

    const blog = new Blog({
      title,
      slug,
      author: req.user._id,
      authorName: req.user.name,
      category,
      image,
      excerpt,
      content,
      tags: tags ? tags.split(",").map((t) => t.trim()) : [],
      status,
    });

    await blog.save();
    req.flash("success", "Blog created successfully!");
    res.redirect("/admin/blogs");
  })
);

// Approve/Reject blog comment
router.put(
  "/admin/blogs/:id/comment/:commentId/approve",
  isAdmin,
  wrapAsync(async (req, res) => {
    const { id, commentId } = req.params;
    const blog = await Blog.findById(id);

    const comment = blog.comments.id(commentId);
    if (!comment) {
      throw new ExpressError(404, "Comment not found!");
    }

    comment.isApproved = !comment.isApproved;
    await blog.save();

    req.flash("success", "Comment updated successfully!");
    res.redirect(`/admin/blogs/${id}/view`);
  })
);

// Delete blog comment
router.delete(
  "/admin/blogs/:id/comment/:commentId",
  isAdmin,
  wrapAsync(async (req, res) => {
    const { id, commentId } = req.params;
    const blog = await Blog.findById(id);

    blog.comments = blog.comments.filter(
      (c) => c._id.toString() !== commentId
    );
    await blog.save();

    req.flash("success", "Comment deleted successfully!");
    res.redirect(`/admin/blogs/${id}/view`);
  })
);

// Delete blog
router.delete(
  "/admin/blogs/:id",
  isAdmin,
  wrapAsync(async (req, res) => {
    await Blog.findByIdAndDelete(req.params.id);
    req.flash("success", "Blog deleted successfully!");
    res.redirect("/admin/blogs");
  })
);

module.exports = router;
