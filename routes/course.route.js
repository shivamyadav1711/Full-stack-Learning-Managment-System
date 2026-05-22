import express from "express";

import {
  createNewCourse,
  getPublishedCourses,
  getMyCreatedCourses,
  getCourseDetails,
  addLectureToCourse,
  getCourseLectures,
  deleteCourse,
  addReview,
  addComment,
  editReview,
  deleteReview,
  editComment,
  deleteComment,
} from "../controllers/course.controller.js";

import { isAuthenticated } from "../middleware/auth.middleware.js";

import { upload } from "../middleware/multer.middleware.js";

const router = express.Router();

/**
 * CREATE COURSE
 */
router.post(
  "/",
  isAuthenticated,
  upload.single("thumbnail"),
  createNewCourse
);

/**
 * GET ALL PUBLISHED COURSES
 * PUBLIC ROUTE
 */
router.get(
  "/published",
  isAuthenticated,
  getPublishedCourses
);

/**
 * GET MY CREATED COURSES
 */
router.get(
  "/my-courses",
  isAuthenticated,
  getMyCreatedCourses
);

/**
 * GET SINGLE COURSE DETAILS
 */
router.get(
  "/:courseId",
  getCourseDetails
);

/**
 * ADD LECTURE TO COURSE
 */
router.post(
  "/:courseId/lecture",
  isAuthenticated,
  upload.single("video"),
  addLectureToCourse
);

/**
 * GET COURSE LECTURES
 */
router.get(
  "/:courseId/lectures",
  getCourseLectures
);

/**
 * ADD REVIEW
 */
router.post(
  "/:courseId/review",
  isAuthenticated,
  addReview
);

/**
 * EDIT REVIEW
 */
router.patch(
  "/:courseId/review/:reviewId",
  isAuthenticated,
  editReview
);

/**
 * DELETE REVIEW
 */
router.delete(
  "/:courseId/review/:reviewId",
  isAuthenticated,
  deleteReview
);

/**
 * ADD COMMENT
 */
router.post(
  "/:courseId/comment",
  isAuthenticated,
  addComment
);

/**
 * EDIT COMMENT
 */
router.patch(
  "/:courseId/comment/:commentId",
  isAuthenticated,
  editComment
);

/**
 * DELETE COMMENT
 */
router.delete(
  "/:courseId/comment/:commentId",
  isAuthenticated,
  deleteComment
);

/**
 * DELETE COURSE
 */
router.delete(
  "/:courseId",
  isAuthenticated,
  deleteCourse
);

export default router;