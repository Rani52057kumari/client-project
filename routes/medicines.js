const express = require("express");
const router = express.Router();
const Medicine = require("../models/medicine.js");
const User = require("../models/user.js");
const ExpressError = require("../utils/ExpressError.js");
const wrapAsync = require("../utils/wrapAsync.js");
const { medicineSchema, commentSchema } = require("../schema.js");

// Middleware for validation
const validateMedicine = (req, res, next) => {
  const { error } = medicineSchema.validate(req.body);
  if (error) {
    const msg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, msg);
  } else {
    next();
  }
};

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

// Get all medicines with search functionality
router.get(
  "/medicines",
  wrapAsync(async (req, res) => {
    const { search, category, page = 1 } = req.query;
    let query = { isAvailable: true };

    // Search filter
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { genericName: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { manufacturer: { $regex: search, $options: "i" } },
      ];
    }

    // Category filter
    if (category) {
      query.category = category;
    }

    const pageSize = 12;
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

    res.render("products/medicines.ejs", {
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

// Get medicine details with comments
router.get(
  "/medicines/:id",
  wrapAsync(async (req, res) => {
    const { id } = req.params;
    const medicine = await Medicine.findById(id).populate("comments.user");

    if (!medicine) {
      throw new ExpressError(404, "Medicine not found!");
    }

    // Calculate average rating
    let avgRating = 0;
    if (medicine.comments.length > 0) {
      const totalRating = medicine.comments.reduce(
        (sum, comment) => sum + (comment.rating || 0),
        0
      );
      avgRating = (totalRating / medicine.comments.length).toFixed(1);
    }

    res.render("products/medicineDetail.ejs", {
      medicine,
      avgRating,
    });
  })
);

// Add comment on medicine
router.post(
  "/medicines/:id/comment",
  isLoggedIn,
  validateComment,
  wrapAsync(async (req, res) => {
    const { id } = req.params;
    const { comment, rating } = req.body.comment;

    const medicine = await Medicine.findById(id);
    if (!medicine) {
      throw new ExpressError(404, "Medicine not found!");
    }

    const newComment = {
      user: req.user._id,
      userName: req.user.name,
      userEmail: req.user.email,
      comment,
      rating,
      isApproved: true, // Auto-approve for now, can be changed
    };

    medicine.comments.push(newComment);

    // Update average rating
    const totalRating = medicine.comments.reduce(
      (sum, c) => sum + (c.rating || 0),
      0
    );
    medicine.avgRating = (totalRating / medicine.comments.length).toFixed(1);
    medicine.totalComments = medicine.comments.length;

    await medicine.save();

    req.flash("success", "Comment added successfully!");
    res.redirect(`/medicines/${id}`);
  })
);

// Delete comment (only by comment author)
router.delete(
  "/medicines/:id/comment/:commentId",
  isLoggedIn,
  wrapAsync(async (req, res) => {
    const { id, commentId } = req.params;

    const medicine = await Medicine.findById(id);
    if (!medicine) {
      throw new ExpressError(404, "Medicine not found!");
    }

    const commentIndex = medicine.comments.findIndex(
      (c) => c._id.toString() === commentId
    );

    if (commentIndex === -1) {
      throw new ExpressError(404, "Comment not found!");
    }

    // Check if user is comment author
    if (
      medicine.comments[commentIndex].user.toString() !== req.user._id.toString()
    ) {
      throw new ExpressError(403, "You can only delete your own comments!");
    }

    medicine.comments.splice(commentIndex, 1);

    // Update average rating
    if (medicine.comments.length > 0) {
      const totalRating = medicine.comments.reduce(
        (sum, c) => sum + (c.rating || 0),
        0
      );
      medicine.avgRating = (totalRating / medicine.comments.length).toFixed(1);
    } else {
      medicine.avgRating = 0;
    }
    medicine.totalComments = medicine.comments.length;

    await medicine.save();

    req.flash("success", "Comment deleted successfully!");
    res.redirect(`/medicines/${id}`);
  })
);

// Admin routes (you can add isAdmin middleware)

// Get all medicines for admin
router.get(
  "/admin/medicines",
  wrapAsync(async (req, res) => {
    const medicines = await Medicine.find({}).sort({ createdAt: -1 });
    res.render("products/adminMedicines.ejs", { medicines });
  })
);

// Add new medicine form
router.get("/admin/medicines/new", (req, res) => {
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
  res.render("products/newMedicine.ejs", { categories });
});

// Create new medicine
router.post(
  "/admin/medicines",
  validateMedicine,
  wrapAsync(async (req, res) => {
    const medicine = new Medicine(req.body.medicine);
    await medicine.save();
    req.flash("success", "Medicine added successfully!");
    res.redirect("/admin/medicines");
  })
);

// Edit medicine form
router.get(
  "/admin/medicines/:id/edit",
  wrapAsync(async (req, res) => {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine) {
      throw new ExpressError(404, "Medicine not found!");
    }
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
    res.render("products/editMedicine.ejs", { medicine, categories });
  })
);

// Update medicine
router.put(
  "/admin/medicines/:id",
  validateMedicine,
  wrapAsync(async (req, res) => {
    const medicine = await Medicine.findByIdAndUpdate(
      req.params.id,
      { ...req.body.medicine, updatedAt: Date.now() },
      { runValidators: true, new: true }
    );
    req.flash("success", "Medicine updated successfully!");
    res.redirect(`/admin/medicines/${medicine._id}`);
  })
);

// Delete medicine
router.delete(
  "/admin/medicines/:id",
  wrapAsync(async (req, res) => {
    await Medicine.findByIdAndDelete(req.params.id);
    req.flash("success", "Medicine deleted successfully!");
    res.redirect("/admin/medicines");
  })
);

module.exports = router;
