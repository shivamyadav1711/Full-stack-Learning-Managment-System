import { User } from "../models/user.model.js";

import { generateToken } from "../utils/generateToken.js";

import {
  deleteMediaFromCloudinary,
  uploadMedia,
} from "../utils/cloudinary.js";

import {
  catchAsync,
  AppError,
} from "../middleware/error.middleware.js";

import crypto from "crypto";

/**
 * SIGNUP
 */
export const createUserAccount =
  catchAsync(async (req, res) => {
    const {
      name,
      email,
      password,
      role = "student",
    } = req.body;

    if (!name || !email || !password) {
      throw new AppError(
        "Please provide all required fields",
        400
      );
    }

    if (password.length < 8) {
      throw new AppError(
        "Password must be at least 8 characters",
        400
      );
    }

    const existingUser =
      await User.findOne({
        email: email.toLowerCase(),
      });

    if (existingUser) {
      throw new AppError(
        "User already exists with this email",
        400
      );
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role,
    });

    await user.updateLastActive();

    generateToken(
      res,
      user._id,
      "Account created successfully"
    );
  });

/**
 * SIGNIN
 */
export const authenticateUser =
  catchAsync(async (req, res) => {
    const { email, password } =
      req.body;

    if (!email || !password) {
      throw new AppError(
        "Please provide email and password",
        400
      );
    }

    const user = await User.findOne({
      email: email.toLowerCase(),
    }).select("+password");

    if (
      !user ||
      !(await user.comparePassword(
        password
      ))
    ) {
      throw new AppError(
        "Invalid email or password",
        401
      );
    }

    await user.updateLastActive();

    generateToken(
      res,
      user._id,
      `Welcome back ${user.name}`
    );
  });

/**
 * LOGOUT
 */
export const signOutUser =
  catchAsync(async (_, res) => {
    res.cookie("token", "", {
      maxAge: 0,
    });

    res.status(200).json({
      success: true,
      message:
        "Signed out successfully",
    });
  });

/**
 * GET PROFILE
 */
export const getCurrentUserProfile =
  catchAsync(async (req, res) => {
    const user =
      await User.findById(req.id)
        .populate({
          path:
            "enrolledCourses.course",
          select:
            "title description thumbnail",
        })
        .populate({
          path: "createdCourses",
          select:
            "title thumbnail enrolledStudents",
        });

    if (!user) {
      throw new AppError(
        "User not found",
        404
      );
    }

    res.status(200).json({
      success: true,
      data: {
        ...user.toJSON(),
        totalEnrolledCourses:
          user.totalEnrolledCourses,
      },
    });
  });

/**
 * UPDATE PROFILE
 */
export const updateUserProfile =
  catchAsync(async (req, res) => {
    const { name, email, bio } =
      req.body;

    const updateData = {
      name,
      email:
        email?.toLowerCase(),
      bio,
    };

    if (req.file) {
      const avatarResult =
        await uploadMedia(
          req.file.path
        );

      updateData.avatar =
        avatarResult?.secure_url;

      const user =
        await User.findById(
          req.id
        );

      if (
        user?.avatar &&
        user.avatar !==
          "default-avatar.png"
      ) {
        await deleteMediaFromCloudinary(
          user.avatar
        );
      }
    }

    const updatedUser =
      await User.findByIdAndUpdate(
        req.id,
        updateData,
        {
          new: true,
          runValidators: true,
        }
      );

    if (!updatedUser) {
      throw new AppError(
        "User not found",
        404
      );
    }

    res.status(200).json({
      success: true,
      message:
        "Profile updated successfully",
      data: updatedUser,
    });
  });

/**
 * CHANGE PASSWORD
 */
export const changeUserPassword =
  catchAsync(async (req, res) => {
    const {
      currentPassword,
      newPassword,
    } = req.body;

    if (
      !currentPassword ||
      !newPassword
    ) {
      throw new AppError(
        "Please provide all fields",
        400
      );
    }

    const user =
      await User.findById(
        req.id
      ).select("+password");

    if (!user) {
      throw new AppError(
        "User not found",
        404
      );
    }

    const isMatch =
      await user.comparePassword(
        currentPassword
      );

    if (!isMatch) {
      throw new AppError(
        "Current password is incorrect",
        401
      );
    }

    user.password = newPassword;

    await user.save();

    res.status(200).json({
      success: true,
      message:
        "Password changed successfully",
    });
  });

/**
 * FORGOT PASSWORD
 */
export const forgotPassword =
  catchAsync(async (req, res) => {
    const { email } = req.body;

    if (!email) {
      throw new AppError(
        "Please provide email",
        400
      );
    }

    const user = await User.findOne({
      email: email.toLowerCase(),
    });

    if (!user) {
      throw new AppError(
        "No user found with this email",
        404
      );
    }

    const resetToken =
      user.getResetPasswordToken();

    await user.save({
      validateBeforeSave: false,
    });

    // FRONTEND RESET URL
    const resetUrl = `http://localhost:3000/reset-password/${resetToken}`;

    res.status(200).json({
  success: true,
  message:
    "Password reset link generated successfully",
  resetToken,
});
  });

/**
 * RESET PASSWORD
 */
export const resetPassword =
  catchAsync(async (req, res) => {
    const { token } = req.params;

    const { password } = req.body;

    if (!password) {
      throw new AppError(
        "Password is required",
        400
      );
    }

    if (password.length < 8) {
      throw new AppError(
        "Password must be at least 8 characters",
        400
      );
    }

    const hashedToken =
      crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    const user = await User.findOne({
      resetPasswordToken:
        hashedToken,

      resetPasswordExpire: {
        $gt: Date.now(),
      },
    });

    if (!user) {
      throw new AppError(
        "Invalid or expired reset token",
        400
      );
    }

    user.password = password;

    user.resetPasswordToken =
      undefined;

    user.resetPasswordExpire =
      undefined;

    await user.save();

    res.status(200).json({
      success: true,
      message:
        "Password reset successful",
    });
  });

/**
 * DELETE ACCOUNT
 */
export const deleteUserAccount =
  catchAsync(async (req, res) => {
    const user =
      await User.findById(
        req.id
      );

    if (!user) {
      throw new AppError(
        "User not found",
        404
      );
    }

    if (
      user.avatar &&
      user.avatar !==
        "default-avatar.png"
    ) {
      await deleteMediaFromCloudinary(
        user.avatar
      );
    }

    await User.findByIdAndDelete(
      req.id
    );

    res.cookie("token", "", {
      maxAge: 0,
    });

    res.status(200).json({
      success: true,
      message:
        "Account deleted successfully",
    });
  });