require("dotenv").config();

const bcrypt = require("bcrypt");

const { connectDb } = require("../config/db");
const Service = require("../models/Service");
const Provider = require("../models/Provider");
const User = require("../models/User");

async function seed() {
  await connectDb();

  const serviceCount = await Service.countDocuments();
  if (serviceCount === 0) {
    await Service.insertMany([
      { name: "Electrician", category: "electrician", basePrice: 599 },
      { name: "Plumber", category: "plumber", basePrice: 499 },
      { name: "Tutor", category: "tutor", basePrice: 399 },
      { name: "Cleaner", category: "cleaner", basePrice: 299 },
    ]);
    console.log("Seeded services");
  }

  const providerTotal = await Provider.countDocuments();
  if (providerTotal === 0) {
    await Provider.insertMany([
      {
        name: "A1 Electric Works",
        skills: ["electrician"],
        locationText: "XYZ College",
        ratingAvg: 4.7,
        ratingCount: 120,
        approved: true,
      },
      {
        name: "CityElec Services",
        skills: ["electrician"],
        locationText: "Main Hostel",
        ratingAvg: 4.4,
        ratingCount: 65,
        approved: true,
      },
      {
        name: "GlowPlumb Services",
        skills: ["plumber"],
        locationText: "XYZ College",
        ratingAvg: 4.6,
        ratingCount: 88,
        approved: true,
      },
      {
        name: "QuickFix Plumbers",
        skills: ["plumber"],
        locationText: "Main Hostel",
        ratingAvg: 4.5,
        ratingCount: 54,
        approved: true,
      },
      {
        name: "TutorSpot",
        skills: ["tutor"],
        locationText: "XYZ College",
        ratingAvg: 4.8,
        ratingCount: 200,
        approved: true,
      },
      {
        name: "CleanSweep Cleaners",
        skills: ["cleaner"],
        locationText: "XYZ College",
        ratingAvg: 4.6,
        ratingCount: 110,
        approved: true,
      },
    ]);
    console.log("Seeded demo providers (no userId, approved)");
  } else {
    await Provider.updateMany(
      { userId: { $exists: false } },
      { $set: { approved: true } },
    );
    console.log("Updated legacy demo providers: approved=true");
  }

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const exists = await User.findOne({
      email: adminEmail.trim().toLowerCase(),
    });
    if (!exists) {
      const passwordHash = await bcrypt.hash(String(adminPassword), 10);
      await User.create({
        name: "Platform Admin",
        email: adminEmail.trim().toLowerCase(),
        phone: "",
        passwordHash,
        role: "admin",
      });
      console.log("Seeded admin user from ADMIN_EMAIL");
    }
  } else {
    console.log(
      "Skip admin seed (set ADMIN_EMAIL and ADMIN_PASSWORD in .env to create admin)",
    );
  }

  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
