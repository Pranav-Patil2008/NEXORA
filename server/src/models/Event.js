import mongoose from "mongoose";

const participantSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: { type: String, trim: true, maxlength: 120 },
    email: { type: String, trim: true, lowercase: true, maxlength: 254 },
    college: { type: String, trim: true, maxlength: 150 },
    registrationDate: { type: Date, default: Date.now },
    specialRequirements: { type: String, trim: true, maxlength: 1000 },
  },
  { _id: false },
);

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
      minlength: 3,
      maxlength: 100,
    },
    description: {
      type: String,
      required: [true, "Event description is required"],
      trim: true,
      minlength: 10,
      maxlength: 5000,
    },
    date: {
      type: Date,
      required: [true, "Event date is required"],
    },
    location: {
      type: String,
      required: [true, "Event location is required"],
      trim: true,
      minlength: 2,
      maxlength: 200,
    },
    capacity: {
      type: Number,
      required: [true, "Event capacity is required"],
      min: [1, "Capacity must be at least 1"],
      max: [100000, "Capacity cannot exceed 100000"],
    },
    category: {
      type: String,
      trim: true,
      maxlength: 80,
      default: "General",
      index: true,
    },
    status: {
      type: String,
      enum: ["draft", "pending_approval", "revision", "approved", "registration_open", "filling_fast", "almost_full", "full", "live", "completed", "archived", "cancelled", "published"],
      default: "draft",
      index: true,
    },
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: "College", default: null, index: true },
    departmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Department", default: null, index: true },
    eventType: { type: String, default: "general", trim: true, index: true },
    budget: { type: Number, min: 0, default: 0 },
    expectedRevenue: { type: Number, min: 0, default: 0 },
    teamEvent: { type: Boolean, default: false },
    teamMinSize: { type: Number, min: 1, default: 1 },
    teamMaxSize: { type: Number, min: 1, default: 1 },
    approvalRequired: { type: Boolean, default: true },
    marketingPlan: { type: mongoose.Schema.Types.Mixed, default: {} },
    riskAssessment: { type: mongoose.Schema.Types.Mixed, default: {} },
    // When true (default), registrations after capacity is reached are
    // offered a waitlist spot instead of a hard rejection, and the
    // longest-waiting person is auto-promoted whenever a seat frees up.
    waitlistEnabled: { type: Boolean, default: true },
    latitude: { type: Number, min: -90, max: 90, default: null },
    longitude: { type: Number, min: -180, max: 180, default: null },
    building: { type: String, trim: true, maxlength: 150, default: "" },
    tags: {
      type: [String],
      default: [],
      validate: {
        validator: (value) => value.length <= 20,
        message: "An event can have at most 20 tags",
      },
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Event creator is required"],
      index: true,
    },
    organizerName: {
      type: String,
      required: [true, "Organizer name is required"],
      trim: true,
      maxlength: 120,
    },
    participants: {
      type: [participantSchema],
      default: [],
    },
    image: {
      type: String,
      default: "",
      maxlength: 2000,
    },
  },
  { timestamps: true },
);

eventSchema.index({ date: 1 });
eventSchema.index({ tags: 1 });
eventSchema.index({ createdBy: 1, date: 1 });
eventSchema.index({ collegeId: 1, status: 1, date: 1 });
eventSchema.index({ eventType: 1, date: 1 });
eventSchema.index({ "participants.userId": 1 });

eventSchema.virtual("isFull").get(function () {
  const participants = Array.isArray(this.participants)
    ? this.participants
    : [];

  return participants.length >= this.capacity;
});

eventSchema.virtual("isPast").get(function () {
  return new Date(this.date) < new Date();
});

eventSchema.methods.isUserRegistered = function (userId) {
  const participants = Array.isArray(this.participants)
    ? this.participants
    : [];

  return participants.some(
    (participant) =>
      participant.userId?.toString() === userId?.toString(),
  );
};

eventSchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.participantCount = ret.participants?.length || 0;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model("Event", eventSchema);
