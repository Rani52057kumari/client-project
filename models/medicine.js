const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const commentSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    userName: {
      type: String,
      required: true,
    },
    userEmail: {
      type: String,
      required: true,
    },
    comment: {
      type: String,
      required: true,
      trim: true,
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  }
);

const medicineSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    genericName: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    dosage: {
      type: String,
      trim: true,
    },
    manufacturer: {
      type: String,
      trim: true,
    },
    expiryDate: {
      type: Date,
    },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    category: {
      type: String,
      enum: [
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
      ],
      required: true,
    },
    sideEffects: [
      {
        type: String,
        trim: true,
      },
    ],
    precautions: [
      {
        type: String,
        trim: true,
      },
    ],
    usages: [
      {
        type: String,
        trim: true,
      },
    ],
    image: {
      type: String,
    },
    comments: [commentSchema],
    avgRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalComments: {
      type: Number,
      default: 0,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Medicine", medicineSchema);
