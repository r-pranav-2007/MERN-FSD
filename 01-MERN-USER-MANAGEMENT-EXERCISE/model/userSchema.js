const mongoose = require("mongoose");

const emailRegex = /^[\w.+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

// at least one lowercase, one uppercase and one special character, min 8 chars
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9\s]).{8,}$/;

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
      lowercase: true,
      trim: true,
      match: [emailRegex, "Please enter a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      match: [
        passwordRegex,
        "Password must be at least 8 characters with an uppercase letter, a lowercase letter and a special character",
      ],
    },
    age: {
      type: Number,
      required: [true, "Age is required"],
      validate: {
        validator: (age) => age >= 18,
        message: "Age must be 18 or above",
      },
    },
    role: {
      type: String,
      required: [true, "Role is required"],
      default: "USER",
    },
  },
  { timestamps: true }
);

// don't send the password back in responses
userSchema.set("toJSON", {
  transform: (doc, user) => {
    delete user.password;
    return user;
  },
});

module.exports = mongoose.model("User", userSchema);
