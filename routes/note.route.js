import express from "express";

import {
  createNote,
  deleteNote,
  getLectureNotes,
} from "../controllers/note.controller.js";

import { isAuthenticated }
  from "../middlewares/auth.middleware.js";

const router = express.Router();

// CREATE NOTE
router.post(
  "/",
  isAuthenticated,
  createNote
);

// GET NOTES OF LECTURE
router.get(
  "/:lectureId",
  isAuthenticated,
  getLectureNotes
);

// DELETE NOTE
router.delete(
  "/:noteId",
  isAuthenticated,
  deleteNote
);

export default router;