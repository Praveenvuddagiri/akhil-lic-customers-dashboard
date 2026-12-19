import mongoose from "mongoose";

// A policy plan/product (e.g. LIC plan 986) that can be assigned to many customers.
const PlanSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, trim: true },
    name: { type: String, trim: true },
    description: String,
    documents: [
      { name: String, label: String, category: { type: String, default: "Other" }, url: String, publicId: String, resourceType: String, uploadedAt: { type: Date, default: Date.now } },
    ],
  },
  { timestamps: true }
);

export default mongoose.models.Plan || mongoose.model("Plan", PlanSchema);
