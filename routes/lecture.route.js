import express from "express";

import {
  addLecture,
  getCourseLectures,
} from "../controllers/lecture.controller.js";

import { isAuthenticated } from "../middleware/auth.middleware.js";

import { upload } from "../middleware/multer.middleware.js";

const router = express.Router();

// ADD LECTURE
router.post(
  "/:courseId",
  isAuthenticated,
  upload.single("video"),
  addLecture
);

// GET LECTURES
router.get(
  "/:courseId",
  getCourseLectures
);

export default router;