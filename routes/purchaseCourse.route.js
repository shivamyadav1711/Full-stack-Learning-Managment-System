import express from "express";

import {
  getCoursePurchaseStatus,
  getPurchasedCourses,
  handleStripeWebhook,
  initiateStripeCheckout,
} from "../controllers/coursePurchase.controller.js";

import {
  isAuthenticated,
} from "../middleware/auth.middleware.js";

const router = express.Router();

/**
 * =========================================
 * CREATE RAZORPAY ORDER
 * POST /api/v1/purchase/checkout/create-checkout-session
 * =========================================
 */
router.post(
  "/checkout/create-checkout-session",
  isAuthenticated,
  initiateStripeCheckout
);

/**
 * =========================================
 * VERIFY RAZORPAY PAYMENT
 * POST /api/v1/purchase/verify-payment
 * =========================================
 */
router.post(
  "/verify-payment",
  isAuthenticated,
  handleStripeWebhook
);

/**
 * =========================================
 * GET COURSE DETAILS + PURCHASE STATUS
 * GET /api/v1/purchase/course/:courseId/detail-with-status
 * =========================================
 */
router.get(
  "/course/:courseId/detail-with-status",
  isAuthenticated,
  getCoursePurchaseStatus
);

/**
 * =========================================
 * GET ALL PURCHASED COURSES
 * GET /api/v1/purchase
 * =========================================
 */
router.get(
  "/",
  isAuthenticated,
  getPurchasedCourses
);

export default router;