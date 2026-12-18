const mongoose = require("mongoose");

const LOAN_TYPES = ["HOME", "PERSONAL", "EDUCATION", "VEHICLE"];
const STATUSES = ["DRAFT", "PENDING", "APPROVED", "REJECTED", "CANCELLED"];

const requestSchema = new mongoose.Schema(
  {
    // always the logged-in user, never taken from the body
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User is required"],
    },
    loanType: {
      type: String,
      required: [true, "Loan type is required"],
      enum: {
        values: LOAN_TYPES,
        message: "Loan type must be HOME, PERSONAL, EDUCATION or VEHICLE",
      },
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [10000, "Amount must be at least 10,000"],
      max: [10000000, "Amount cannot be more than 10,000,000"],
    },
    tenureMonths: {
      type: Number,
      required: [true, "Tenure is required"],
      min: [6, "Tenure must be between 6 and 360 months"],
      max: [360, "Tenure must be between 6 and 360 months"],
      validate: {
        validator: Number.isInteger,
        message: "Tenure must be a whole number of months",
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
      enum: STATUSES,
      default: "DRAFT",
    },
    submittedAt: Date,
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
    // discarding a draft only sets this flag, the document stays
    isDeleted: {
      type: Boolean,
      default: false,
    },
    deletedAt: Date,
  },
  { timestamps: true }
);

requestSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const Request = mongoose.model("Request", requestSchema);

module.exports = Request;
module.exports.LOAN_TYPES = LOAN_TYPES;
