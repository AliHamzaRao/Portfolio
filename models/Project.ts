import mongoose from "mongoose"

const ProjectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, "Please provide a title"],
    maxlength: [100, "Title cannot be more than 100 characters"],
  },
  // One-line summary shown on the card front / project index.
  tagline: {
    type: String,
    maxlength: [160, "Tagline cannot be more than 160 characters"],
    default: "",
  },
  description: {
    type: String,
    required: [true, "Please provide a description"],
  },
  // Longer case-study body (problem / what I built / my role).
  shortDescription: { type: String, default: "" },
  fullDescription: { type: String, default: "" },
  // My role on the project, e.g. "Frontend lead", "Solo build".
  role: { type: String, default: "" },
  // Grouping for the listing: team | own | healthcare | archive.
  kind: {
    type: String,
    enum: ["team", "own", "healthcare", "archive"],
    default: "own",
  },
  technologies: {
    type: [String],
    default: [],
  },
  images: {
    type: [String],
    default: [],
  },
  githubUrl: { type: String },
  liveUrl: { type: String },
  // Show in the public listing. Hidden projects stay in the DB but off the site.
  visible: { type: Boolean, default: true },
  // Pin to the top of its group.
  featured: { type: Boolean, default: false },
  // Manual sort order within the listing (lower = earlier).
  order: { type: Number, default: 0 },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
})

export default mongoose.models.Project || mongoose.model("Project", ProjectSchema)
