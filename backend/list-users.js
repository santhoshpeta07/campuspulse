const mongoose = require("mongoose");
require("dotenv").config();

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const users = await mongoose.connection.db.collection("users").find({}).toArray();
  console.log("Total:", users.length);
  users.forEach((u) => console.log(" -", u.email, "| role:", u.role, "| hash:", u.password?.slice(0, 15)));
  process.exit(0);
})();