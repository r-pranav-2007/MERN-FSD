// Creates the one ADMIN account. Run from the server folder:
//   node scripts/createAdmin.js
// Afterwards, remove ADMIN_PASSWORD from .env.

require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../model/userSchema");

const needed = ["MONGO_URI", "ADMIN_NAME", "ADMIN_EMAIL", "ADMIN_PASSWORD", "ADMIN_AGE"];

const run = async () => {
  const missing = needed.filter((key) => !process.env[key]);
  if (missing.length) {
    console.error("Missing in .env: " + missing.join(", "));
    process.exit(1);
  }

  let exitCode = 0;
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    const admin = await User.findOne({ role: "ADMIN" });
    if (admin) {
      console.log("An ADMIN already exists: " + admin.email);
      console.log("Nothing was created.");
    } else {
      const created = await new User({
        name: process.env.ADMIN_NAME,
        email: process.env.ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
        age: Number(process.env.ADMIN_AGE),
        role: "ADMIN",
      }).save();
      console.log("Admin created successfully: " + created.email);
    }
  } catch (error) {
    exitCode = 1;
    if (error.code === 11000) {
      console.error("A user with ADMIN_EMAIL already exists. Use a different email.");
    } else if (error.name === "ValidationError") {
      console.error("Validation failed:");
      Object.values(error.errors).forEach((e) => console.error(" - " + e.message));
    } else {
      console.error("Could not create the admin: " + error.message);
    }
  }

  await mongoose.disconnect();
  process.exit(exitCode);
};

run();
