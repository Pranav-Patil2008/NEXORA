import mongoose from "mongoose";
import dotenv from "dotenv";

import Event from "../src/models/Event.js";
import User from "../src/models/User.js";

dotenv.config();

const seedAnalyticsData = async () => {
  try {
    // =========================================================
    // CONNECT DATABASE
    // =========================================================

    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");

    // =========================================================
    // GET PARTICIPANT USERS
    // =========================================================

    const users = await User.find({
      role: "participant",
    })
      .select("_id firstName lastName email college")
      .limit(50)
      .lean();

    console.log(`Found ${users.length} participant users`);

    if (!users.length) {
      console.log(
        "No participant users found. Create participant accounts first.",
      );

      await mongoose.disconnect();
      process.exit(0);
    }

    // =========================================================
    // GET EVENTS
    // =========================================================

    const events = await Event.find({})
      .sort({ createdAt: 1 })
      .limit(10);

    console.log(`Found ${events.length} events`);

    if (!events.length) {
      console.log("No events found.");

      await mongoose.disconnect();
      process.exit(0);
    }

    // =========================================================
    // MONTHLY REGISTRATION DISTRIBUTION
    // =========================================================

    const now = new Date();

    /*
      We want registration data spread across the
      last 6 months.

      Event 1 -> 6 months ago
      Event 2 -> 5 months ago
      Event 3 -> 4 months ago
      Event 4 -> 3 months ago
      Event 5 -> 2 months ago
      Event 6 -> 1 month ago
      Event 7 -> current month
      Event 8 -> current month
      Event 9 -> previous month
      Event 10 -> previous month
    */

    const monthOffsets = [
      6,
      5,
      4,
      3,
      2,
      1,
      0,
      0,
      1,
      2,
    ];

    // Different registration counts
    const registrationCounts = [
      8,
      12,
      15,
      20,
      25,
      18,
      30,
      22,
      14,
      10,
    ];

    // =========================================================
    // SEED EVENTS
    // =========================================================

    for (let eventIndex = 0; eventIndex < events.length; eventIndex++) {
      const event = events[eventIndex];

      const participants = [];

      const requestedCount =
        registrationCounts[eventIndex] ||
        10 + eventIndex;

      const participantCount = Math.min(
        requestedCount,
        users.length,
        event.capacity,
      );

      // =======================================================
      // CREATE PARTICIPANTS
      // =======================================================

      for (let i = 0; i < participantCount; i++) {
        const user = users[(eventIndex * 3 + i) % users.length];

        // -----------------------------------------------------
        // Registration date
        // -----------------------------------------------------

        const registrationDate = new Date(now);

        const monthOffset =
          monthOffsets[eventIndex] ?? 0;

        registrationDate.setMonth(
          registrationDate.getMonth() - monthOffset,
        );

        // Spread registrations throughout the month
        registrationDate.setDate(
          Math.min(
            5 + i * 2,
            25,
          ),
        );

        registrationDate.setHours(
          9 + (i % 8),
          (i * 7) % 60,
          0,
          0,
        );

        // -----------------------------------------------------
        // Participant object
        // -----------------------------------------------------

        participants.push({
          userId: user._id,

          name:
            `${user.firstName || ""} ${
              user.lastName || ""
            }`.trim() || "Demo Participant",

          email: user.email,

          college:
            user.college ||
            "Government Polytechnic",

          registrationDate,

          specialRequirements: "",
        });
      }

      // =======================================================
      // SAVE
      // =======================================================

      event.participants = participants;

      await event.save();

      console.log(
        `✓ ${event.title}: ${participants.length} registrations`,
      );
    }

    // =========================================================
    // COMPLETE
    // =========================================================

    console.log(
      "\n✓ Analytics demo data created successfully.",
    );

    console.log(
      "✓ Registration data has been added to Event.participants[]",
    );

    console.log(
      "✓ Registration dates were distributed across the last 6 months.",
    );

    await mongoose.disconnect();

    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error);

    try {
      await mongoose.disconnect();
    } catch {
      // Ignore disconnect errors
    }

    process.exit(1);
  }
};

seedAnalyticsData();