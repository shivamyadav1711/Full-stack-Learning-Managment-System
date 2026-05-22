import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import crypto from "crypto";

const userSchema =
  new mongoose.Schema(
    {
      name: {
        type: String,

        required: [
          true,
          "Name is required",
        ],

        trim: true,

        maxLength: [
          50,
          "Name cannot exceed 50 characters",
        ],
      },

      email: {
        type: String,

        required: [
          true,
          "Email is required",
        ],

        unique: true,

        trim: true,

        lowercase: true,

        match: [
          /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/,

          "Please provide a valid email",
        ],
      },

      password: {
        type: String,

        required: [
          true,
          "Password is required",
        ],

        minLength: [
          8,
          "Password must be at least 8 characters",
        ],

        select: false,
      },

      role: {
        type: String,

        enum: {
          values: [
            "student",
            "instructor",
            "admin",
          ],

          message:
            "Please select a valid role",
        },

        default: "student",
      },

      avatar: {
        type: String,

        default:
          "default-avatar.png",
      },

      bio: {
        type: String,

        maxLength: [
          200,
          "Bio cannot exceed 200 characters",
        ],
      },

      enrolledCourses: [
        {
          course: {
            type:
              mongoose.Schema.Types.ObjectId,

            ref: "Course",

            required: true,
          },

          enrolledAt: {
            type: Date,

            default:
              Date.now,
          },
        },
      ],

      createdCourses: [
        {
          type:
            mongoose.Schema.Types.ObjectId,

          ref: "Course",
        },
      ],

      // ================= FORGOT PASSWORD =================

      resetPasswordToken:
        String,

      resetPasswordExpire:
        Date,

      // ================= ACTIVE =================

      lastActive: {
        type: Date,

        default: Date.now,
      },
    },

    {
      timestamps: true,

      toJSON: {
        virtuals: true,
      },

      toObject: {
        virtuals: true,
      },
    }
  );

// ================= INDEXES =================

userSchema.index({
  email: 1,
});

userSchema.index({
  role: 1,
});

userSchema.index({
  "enrolledCourses.course": 1,
});

// ================= HASH PASSWORD =================

userSchema.pre(
  "save",

  async function (next) {

    if (
      !this.isModified(
        "password"
      )
    ) {

      return next();

    }

    this.password =
      await bcrypt.hash(
        this.password,
        12
      );

    next();

  }
);

// ================= COMPARE PASSWORD =================

userSchema.methods.comparePassword =
  async function (
    enteredPassword
  ) {

    return await bcrypt.compare(
      enteredPassword,
      this.password
    );

  };

// ================= GENERATE RESET PASSWORD TOKEN =================

userSchema.methods.getResetPasswordToken =
  function () {

    // Generate token

    const resetToken =
      crypto
        .randomBytes(20)
        .toString("hex");

    // Hash token and save in DB

    this.resetPasswordToken =
      crypto
        .createHash(
          "sha256"
        )
        .update(resetToken)
        .digest("hex");

    // Expire in 10 minutes

    this.resetPasswordExpire =
      Date.now() +
      10 *
        60 *
        1000;

    return resetToken;

  };

// ================= TOTAL ENROLLED =================

userSchema.virtual(
  "totalEnrolledCourses"
).get(function () {

  return this
    .enrolledCourses?.length;

});

// ================= UPDATE LAST ACTIVE =================

userSchema.methods.updateLastActive =
  function () {

    this.lastActive =
      Date.now();

    return this.save({
      validateBeforeSave:
        false,
    });

  };

// ================= EXPORT =================

export const User =
  mongoose.model(
    "User",
    userSchema
  );