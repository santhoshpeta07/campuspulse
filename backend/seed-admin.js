const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const hash = await bcrypt.hash("admin12345", 10);
    const result = await mongoose.connection.db.collection("users").updateOne(
      { email: "admin@campus.com" },
      { $set: { name: "Admin", email: "admin@campus.com", password: hash, role: "admin" } },
      { upsert: true }
    );
    console.log("Matched:", result.matchedCount, "| Modified:", result.modifiedCount, "| Upserted:", result.upsertedCount);
    console.log("✅ Admin ready: admin@campus.com / admin12345");
    process.exit(0);
  } catch (error) {
    console.error("ERR:", error.message);
    process.exit(1);
  }
})();