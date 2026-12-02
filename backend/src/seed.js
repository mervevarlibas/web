import "dotenv/config";
import bcrypt from "bcryptjs";
import { connectDatabase } from "./config/database.js";
import { User } from "./models/user-model.js";
import { Event } from "./models/event-model.js";
import { seedEvents } from "./data/seed-events.js";

async function seed() {
    try {
        await connectDatabase();

        await Event.deleteMany({});
        await User.deleteMany({});

        const passwordHash = await bcrypt.hash("seed-secret-123", 10);
        const seedUser = await User.create({
            name: "Seed User",
            email: "seed@kampus.edu.tr",
            passwordHash,
        });

        const eventsWithOwner = seedEvents.map((ev) => ({
            ...ev,
            owner: seedUser._id,
        }));

        await Event.insertMany(eventsWithOwner);
        console.log(`${eventsWithOwner.length} etkinlik eklendi`);
        process.exit(0);
    } catch (err) {
        console.error("Seed hatası:", err);
        process.exit(1);
    }
}

seed();