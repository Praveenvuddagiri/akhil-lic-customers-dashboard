import mongoose from "mongoose";

const PolicySchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true, index: true },
    policyNo: { type: String, required: true, unique: true, trim: true },
    plan: { type: mongoose.Schema.Types.ObjectId, ref: "Plan" },
    commencementDate: Date,
    mode: { type: String, enum: ["Monthly", "Quarterly", "Half-Yearly", "Yearly"], default: "Yearly" },
    flg: { type: String, enum: ["FY", "ST", "Other"], default: "FY" }, // FY first year, ST second term
    premium: { type: Number, default: 0 },
    dueDate: Date,
    maturityDate: Date,
    sumAssured: Number,
    term: Number,
    commission: { type: Number, default: 0 },
    status: { type: String, enum: ["Active", "Lapsed", "Matured", "Closed"], default: "Active" },
    notes: String,
    documents: [
      { name: String, category: { type: String, default: "Other" }, label: String, url: String, publicId: String, resourceType: String, uploadedAt: { type: Date, default: Date.now } },
    ],
  },
  { timestamps: true }
);

export default mongoose.models.Policy || mongoose.model("Policy", PolicySchema);
