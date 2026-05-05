const Joi = require("joi");

// Medicine Validation Schema
module.exports.medicineSchema = Joi.object({
  medicine: Joi.object({
    name: Joi.string().required().trim(),
    genericName: Joi.string().trim().allow(""),
    description: Joi.string().trim().allow(""),
    price: Joi.number().required().min(0),
    dosage: Joi.string().trim().allow(""),
    manufacturer: Joi.string().trim().allow(""),
    expiryDate: Joi.date().allow(null),
    stock: Joi.number().required().min(0),
    category: Joi.string()
      .required()
      .valid(
        "Pain Relief",
        "Cold & Flu",
        "Antibiotics",
        "Vitamins",
        "Digestive",
        "Skin Care",
        "Diabetes",
        "Blood Pressure",
        "Allergy",
        "Others"
      ),
    sideEffects: Joi.array().items(Joi.string().trim()).allow(null),
    precautions: Joi.array().items(Joi.string().trim()).allow(null),
    usages: Joi.array().items(Joi.string().trim()).allow(null),
    image: Joi.string().trim().allow(""),
  }).required(),
});

// Medicine Comment Validation Schema
module.exports.commentSchema = Joi.object({
  comment: Joi.object({
    comment: Joi.string().required().trim().min(5).max(500),
    rating: Joi.number().required().min(1).max(5),
  }).required(),
});
