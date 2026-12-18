const path = require("path");
const dotenv = require("dotenv");
dotenv.config();
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const mongoose = require("mongoose");
const User = require("../model/userSchema");

const createAdmin = async () => {
  try {
    const mongoUri =
      process.env.MONGO_URI || "mongodb://127.0.0.1:27017/mern_fsd_bank_requests";
    await mongoose.connect(mongoUri);

    const name = process.env.ADMIN_NAME || "Bank Admin";
    const email = (process.env.ADMIN_EMAIL || "admin@example.com")
      .toLowerCase()
      .trim();
    const password = process.env.ADMIN_PASSWORD || "Admin@12345";
    const age = Number(process.env.ADMIN_AGE || 30);

    const existingAdmin = await User.findOne({
      $or: [{ email }, { role: "ADMIN" }],
    });
    if (existingAdmin) {
      console.log("Admin user already exists:", existingAdmin.email);
      await mongoose.disconnect();
      process.exit(0);
    }

    const admin = await User.create({
      name,
      email,
      password,
      age,
      role: "ADMIN",
    });

    console.log("Admin created successfully:", admin.email);
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error("Error creating admin:", error.message);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }
};

createAdmin();
