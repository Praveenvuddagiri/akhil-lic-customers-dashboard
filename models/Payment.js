import mongoose from "mongoose";

const PaymentSchema = new mongoose.Schema(
  {
    policy: { type: mongoose.Schema.Types.ObjectId, ref: "Policy", required: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
    amount: Number,
    paymentDate: { type: Date, default: Date.now },
    forDueDate: Date,
    modeOfPayment: { type: String, default: "Cash" },
    notes: String,
    receipt: { name: String, url: String, publicId: String, resourceType: String },
  },
  { timestamps: true }
);

export default mongoose.models.Payment || mongoose.model("Payment", PaymentSchema);
