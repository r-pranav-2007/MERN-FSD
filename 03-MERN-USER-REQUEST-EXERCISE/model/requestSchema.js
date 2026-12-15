const mongoose = require("mongoose");

const requestSchema = new mongoose.Schema(
  {
    // the customer who raised the request
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },
    loanType: {
      type: String,
      required: [true, "Loan type is required"],
      enum: {
        values: ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"],
        message: "Loan type must be HOME, PERSONAL, EDUCATION or VEHICLE",
      },
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [10000, "Amount must be between 10,000 and 10,000,000"],
      max: [10000000, "Amount must be between 10,000 and 10,000,000"],
    },
    tenureMonths: {
      type: Number,
      required: [true, "Tenure is required"],
      validate: {
        validator: (value) => Number.isInteger(value) && value >= 6 && value <= 360,
        message: "Tenure must be a whole number from 6 to 360 months",
      },
    },
    purpose: {
      type: String,
      required: [true, "Purpose is required"],
      trim: true,
      minlength: [10, "Purpose must be between 10 and 200 characters"],
      maxlength: [200, "Purpose must be between 10 and 200 characters"],
    },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED", "CANCELLED"],
      default: "PENDING",
    },
    // these three stay empty until an ADMIN decides
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: [300, "Remarks cannot be more than 300 characters"],
    },
    reviewedAt: Date,
  },
  { timestamps: true }
);

requestSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("Request", requestSchema);
