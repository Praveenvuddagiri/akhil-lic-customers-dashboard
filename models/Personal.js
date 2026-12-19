import mongoose from "mongoose";

const PersonalSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    relation: { type: String, default: "Self" },
    aadhaar: { type: String, trim: true },
    dob: Date,
    mobile: String,
    policyNumbers: [String],
    notes: String,
    documents: [
      { name: String, category: { type: String, default: "Other" }, label: String, url: String, publicId: String, resourceType: String, uploadedAt: { type: Date, default: Date.now } },
    ],
  },
  { timestamps: true }
);

export default mongoose.models.Personal || mongoose.model("Personal", PersonalSchema);
