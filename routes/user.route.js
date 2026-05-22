import express from "express";

import {
  authenticateUser,
  changeUserPassword,
  createUserAccount,
  deleteUserAccount,
  getCurrentUserProfile,
  signOutUser,
  updateUserProfile,

  // ================= FORGOT PASSWORD =================
  forgotPassword,
  resetPassword,

} from "../controllers/user.controller.js";

import { isAuthenticated } from "../middleware/auth.middleware.js";

import { upload } from "../middleware/multer.middleware.js";

import {
  validateSignup,
  validateSignin,
  validatePasswordChange,
} from "../middleware/validation.middleware.js";

const router = express.Router();

// ================= AUTH ROUTES =================

router.post(
  "/signup",
  validateSignup,
  createUserAccount
);

router.post(
  "/signin",
  validateSignin,
  authenticateUser
);

router.post(
  "/signout",
  signOutUser
);

// ================= FORGOT PASSWORD =================

router.post(
  "/forgot-password",
  forgotPassword
);

router.post(
  "/reset-password/:token",
  resetPassword
);

// ================= PROFILE ROUTES =================

router.get(
  "/profile",
  isAuthenticated,
  getCurrentUserProfile
);

router.patch(
  "/profile",
  isAuthenticated,
  upload.single("avatar"),
  updateUserProfile
);

// ================= PASSWORD MANAGEMENT =================

router.patch(
  "/change-password",
  isAuthenticated,
  validatePasswordChange,
  changeUserPassword
);

// ================= ACCOUNT MANAGEMENT =================

router.delete(
  "/account",
  isAuthenticated,
  deleteUserAccount
);

export default router;