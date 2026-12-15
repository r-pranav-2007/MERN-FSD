const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// min 8 chars, needs a lowercase, an uppercase and a special character
const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^a-zA-Z0-9]).{8,}$/;

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [EMAIL_PATTERN, "Please enter a valid email address"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      match: [
        PASSWORD_PATTERN,
        "Password must be at least 8 characters and include an uppercase letter, a lowercase letter and a special character",
      ],
      select: false,
    },
    age: {
      type: Number,
      required: [true, "Age is required"],
      min: [18, "Age must be 18 or above"],
    },
    role: {
      type: String,
      enum: {
        values: ["USER", "ADMIN"],
        message: "Role must be either USER or ADMIN",
      },
      default: "USER",
    },
  },
  { timestamps: true }
);

// validation has already run on the plain password by the time this hook runs
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};

// never send the password (or __v) back to the client
userSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model("User", userSchema);
