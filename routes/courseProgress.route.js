import express from "express";

import {
  getUserCourseProgress,
  updateLectureProgress,
  markCourseAsCompleted,
  resetCourseProgress,
} from "../controllers/courseProgress.controller.js";

import {
  isAuthenticated,
} from "../middleware/auth.middleware.js";

const router = express.Router();

/**
 * =========================================
 * GET USER COURSE PROGRESS
 * GET /api/v1/progress/:courseId
 * =========================================
 */
router.get(
  "/:courseId",
  isAuthenticated,
  getUserCourseProgress
);

/**
 * =========================================
 * UPDATE LECTURE PROGRESS
 * PATCH /api/v1/progress/:courseId/lectures/:lectureId
 * =========================================
 */
router.patch(
  "/:courseId/lectures/:lectureId",
  isAuthenticated,
  updateLectureProgress
);

/**
 * =========================================
 * MARK ENTIRE COURSE AS COMPLETED
 * PATCH /api/v1/progress/:courseId/complete
 * =========================================
 */
router.patch(
  "/:courseId/complete",
  isAuthenticated,
  markCourseAsCompleted
);

/**
 * =========================================
 * RESET COURSE PROGRESS
 * PATCH /api/v1/progress/:courseId/reset
 * =========================================
 */
router.patch(
  "/:courseId/reset",
  isAuthenticated,
  resetCourseProgress
);

export default router;