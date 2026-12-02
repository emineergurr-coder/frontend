import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "./config/database.js";
import { Event } from "./models/event-model.js";
import { User } from "./models/user-model.js";
import { seedEvents } from "./data/seed-events.js";

async function seed() {
  await connectDatabase();
  await Event.deleteMany({});
  await User.deleteMany({});

  const passwordHash = await bcrypt.hash("seed123456", 10);
  const seedUser = await User.create({
    name: "Emine Ergür",
    email: "seed@kampus.edu.tr",
    passwordHash,
  });

  const eventsWithOwner = seedEvents.map((ev) => ({
    ...ev,
    owner: seedUser._id,
  }));

  const inserted = await Event.insertMany(eventsWithOwner);
  console.log(`${inserted.length} etkinlik eklendi`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});