const mongoose = require("mongoose");

const email = process.argv[2];

if (!email) {
  console.log("Usage: node scripts/promoteAdmin.js your@email.com");
  process.exit(1);
}

async function main() {
  await mongoose.connect("mongodb://localhost:27017/Forest", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });

  const User = mongoose.model(
    "User",
    new mongoose.Schema({
      email: String,
      role: String,
    })
  );

  const result = await User.updateOne({ email }, { $set: { role: "admin" } });

  if (result.matchedCount === 0) {
    console.log(`No user found with email: ${email}`);
  } else {
    console.log(`Promoted ${email} to admin.`);
  }

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
