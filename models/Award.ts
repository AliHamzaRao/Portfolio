import mongoose from "mongoose"

const AwardSchema = new mongoose.Schema({
  when: { type: String, required: true },   // e.g. "2025", "Oct 2025"
  title: { type: String, required: true },
  note: { type: String, default: "" },
  order: { type: Number, default: 0 },
})

export default mongoose.models.Award || mongoose.model("Award", AwardSchema)
