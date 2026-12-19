import mongoose from "mongoose";

const DocSchema = new mongoose.Schema(
  { name: String, category: { type: String, default: "Other" }, label: String, url: String, publicId: String, resourceType: String, uploadedAt: { type: Date, default: Date.now } },
  { _id: true }
);

const CustomerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    dob: Date,
    mobile: { type: String, trim: true },
    email: { type: String, trim: true },
    gender: String,
    fatherName: String,
    placeOfBirth: String,
    address: String,
    occupation: String,
    employerName: String,
    lengthOfService: String,
    salary: Number,
    qualification: String,
    height: String,
    weight: String,
    abdomen: String,
    anyOperation: String,
    identificationMarks: String,
    nominee: { name: String, gender: String, relation: String },
    family: [
      {
        relation: String,
        name: String,
        age: Number,
        livingState: { type: String, enum: ["Alive", "Deceased", ""], default: "Alive" },
        ageOfDeath: Number,
        causeOfDeath: String,
      },
    ],
    documents: [DocSchema],
  },
  { timestamps: true }
);
CustomerSchema.index({ name: "text", mobile: "text", email: "text" });

export default mongoose.models.Customer || mongoose.model("Customer", CustomerSchema);
