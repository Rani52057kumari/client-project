const mongoose = require("mongoose");
const Medicine = require("../models/medicine.js");

const MONGO_URL = "mongodb://127.0.0.1:27017/tiniylink";

main()
  .then(() => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}

const sampleMedicines = [
  {
    name: "Aspirin",
    genericName: "Acetylsalicylic Acid",
    description:
      "Aspirin is a widely used pain reliever and anti-inflammatory medication.",
    price: 150,
    dosage: "500mg",
    manufacturer: "Bayer",
    stock: 50,
    category: "Pain Relief",
    sideEffects: [
      "Stomach upset",
      "Heartburn",
      "Minor bleeding",
      "Allergic reaction",
    ],
    precautions: [
      "Do not use if allergic to salicylates",
      "Consult doctor if pregnant",
      "May increase bleeding risk",
    ],
    usages: [
      "Relieves headaches and body pain",
      "Reduces fever",
      "Anti-inflammatory properties",
    ],
    isAvailable: true,
  },
  {
    name: "Amoxicillin",
    genericName: "Amoxicillin Trihydrate",
    description:
      "An antibiotic used to treat various bacterial infections.",
    price: 250,
    dosage: "500mg capsule",
    manufacturer: "GSK",
    stock: 30,
    category: "Antibiotics",
    sideEffects: [
      "Nausea",
      "Diarrhea",
      "Rash",
      "Allergic reactions",
    ],
    precautions: [
      "Take with or without food",
      "Complete the full course",
      "Avoid if penicillin allergic",
      "Consult doctor if pregnant",
    ],
    usages: [
      "Treats bacterial infections",
      "Used for ear infections",
      "Throat infections",
      "Pneumonia treatment",
    ],
    isAvailable: true,
  },
  {
    name: "Vitamin C",
    genericName: "Ascorbic Acid",
    description:
      "Essential vitamin for immune system and overall health.",
    price: 200,
    dosage: "1000mg tablet",
    manufacturer: "Nature's Way",
    stock: 100,
    category: "Vitamins",
    sideEffects: ["Mild stomach upset", "Diarrhea"],
    precautions: [
      "Take with water",
      "Do not exceed recommended dose",
      "Store in cool place",
    ],
    usages: [
      "Boosts immunity",
      "Antioxidant properties",
      "Prevents cold and flu",
      "Promotes collagen formation",
    ],
    isAvailable: true,
  },
  {
    name: "Paracetamol",
    genericName: "Acetaminophen",
    description:
      "Common pain reliever and fever reducer for mild to moderate pain.",
    price: 80,
    dosage: "500mg tablet",
    manufacturer: "Crocin",
    stock: 75,
    category: "Pain Relief",
    sideEffects: [
      "Rare allergic reactions",
      "Liver damage at high doses",
    ],
    precautions: [
      "Do not exceed 4000mg per day",
      "Consult doctor if liver disease",
      "Safe for children",
    ],
    usages: [
      "Reduces fever",
      "Relieves headaches",
      "Muscle pain relief",
      "Toothache relief",
    ],
    isAvailable: true,
  },
  {
    name: "Metformin",
    genericName: "Metformin Hydrochloride",
    description:
      "First-line medication for managing type 2 diabetes.",
    price: 350,
    dosage: "500mg tablet",
    manufacturer: "Ranbaxy",
    stock: 45,
    category: "Diabetes",
    sideEffects: [
      "Nausea",
      "Diarrhea",
      "Metallic taste",
      "Vitamin B12 deficiency",
    ],
    precautions: [
      "Take with meals",
      "Monitor kidney function",
      "Regular blood tests required",
      "Avoid alcohol",
    ],
    usages: [
      "Manages blood sugar levels",
      "Weight management",
      "Reduces diabetes complications",
    ],
    isAvailable: true,
  },
];

const initDB = async () => {
  // Clear existing medicines
  await Medicine.deleteMany({});

  // Insert sample medicines
  const createdMedicines = await Medicine.insertMany(sampleMedicines);
  console.log("Sample medicines created successfully!");
  console.log(`Created ${createdMedicines.length} medicines`);

  // Disconnect from DB
  await mongoose.connection.close();
  console.log("Database connection closed");
};

initDB().catch((err) => {
  console.log("Error initializing database:", err);
  mongoose.connection.close();
});
