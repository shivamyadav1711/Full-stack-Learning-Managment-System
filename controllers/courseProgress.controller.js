// ================= courseProgress.controller.js =================

import CourseProgress from "../models/courseProgress.js";
import Course from "../models/course.model.js";

import {
  catchAsync,
  AppError,
} from "../middleware/error.middleware.js";

/**
 * Get user's progress for a specific course
 * @route GET /api/v1/progress/:courseId
 */
export const getUserCourseProgress =
  catchAsync(async (req, res) => {

    const { courseId } =
      req.params;

    // ================= GET COURSE =================

    const courseDetails =
      await Course.findById(
        courseId
      )
        .populate("lectures")
        .select(
          "title thumbnail lectures"
        );

    if (!courseDetails) {

      throw new AppError(
        "Course not found",
        404
      );

    }

    // ================= GET PROGRESS =================

    const courseProgress =
      await CourseProgress.findOne({
        course: courseId,
        user: req.id,
      });

    // ================= NO PROGRESS =================

    if (!courseProgress) {

      return res.status(200).json({
        success: true,

        data: {
          courseDetails,

          progress: [],

          isCompleted: false,

          completionPercentage: 0,
        },
      });

    }

    // ================= CALCULATE =================

    const totalLectures =
      courseDetails.lectures.length;

    const completedLectures =
      courseProgress.lectureProgress.filter(
        (lp) => lp.isCompleted
      ).length;

    const completionPercentage =
      totalLectures > 0
        ? Math.round(
            (completedLectures /
              totalLectures) *
              100
          )
        : 0;

    // ================= UPDATE =================

    courseProgress.completionPercentage =
      completionPercentage;

    courseProgress.isCompleted =
      completionPercentage === 100;

    await courseProgress.save();

    // ================= RESPONSE =================

    res.status(200).json({
      success: true,

      data: {
        courseDetails,

        progress:
          courseProgress.lectureProgress,

        isCompleted:
          courseProgress.isCompleted,

        completionPercentage,
      },
    });

  });

/**
 * Update progress for a specific lecture
 * @route PATCH /api/v1/progress/:courseId/lectures/:lectureId
 */
export const updateLectureProgress =
  catchAsync(async (req, res) => {

    const {
      courseId,
      lectureId,
    } = req.params;

    const {
      isCompleted,
      watchTime,
    } = req.body;

    // ================= CHECK COURSE =================

    const course =
      await Course.findById(
        courseId
      );

    if (!course) {

      throw new AppError(
        "Course not found",
        404
      );

    }

    // ================= FIND OR CREATE =================

    let courseProgress =
      await CourseProgress.findOne({
        course: courseId,
        user: req.id,
      });

    if (!courseProgress) {

      courseProgress =
        await CourseProgress.create({
          user: req.id,

          course: courseId,

          isCompleted: false,

          completionPercentage: 0,

          lectureProgress: [],
        });

    }

    // ================= FIND LECTURE =================

    const lectureIndex =
      courseProgress.lectureProgress.findIndex(
        (lecture) =>
          lecture.lecture.toString() ===
          lectureId
      );

    // ================= UPDATE EXISTING =================

    if (lectureIndex !== -1) {

      if (
        isCompleted !== undefined
      ) {

        courseProgress.lectureProgress[
          lectureIndex
        ].isCompleted =
          isCompleted;

      }

      if (
        watchTime !== undefined
      ) {

        courseProgress.lectureProgress[
          lectureIndex
        ].watchTime =
          watchTime;

      }

    } else {

      // ================= ADD NEW =================

      courseProgress.lectureProgress.push(
        {
          lecture: lectureId,

          isCompleted:
            isCompleted || false,

          watchTime:
            watchTime || 0,
        }
      );

    }

    // ================= RECALCULATE =================

    const totalLectures =
      course.lectures.length;

    const completedLectures =
      courseProgress.lectureProgress.filter(
        (lp) => lp.isCompleted
      ).length;

    const completionPercentage =
      totalLectures > 0
        ? Math.round(
            (completedLectures /
              totalLectures) *
              100
          )
        : 0;

    // ================= SAVE =================

    courseProgress.completionPercentage =
      completionPercentage;

    courseProgress.isCompleted =
      completionPercentage === 100;

    await courseProgress.save();

    // ================= RESPONSE =================

    res.status(200).json({
      success: true,

      message:
        "Lecture progress updated successfully",

      data: {
        progress:
          courseProgress.lectureProgress,

        isCompleted:
          courseProgress.isCompleted,

        completionPercentage,
      },
    });

  });

/**
 * Mark entire course as completed
 * @route PATCH /api/v1/progress/:courseId/complete
 */
export const markCourseAsCompleted =
  catchAsync(async (req, res) => {

    const { courseId } =
      req.params;

    const courseProgress =
      await CourseProgress.findOne({
        course: courseId,
        user: req.id,
      });

    if (!courseProgress) {

      throw new AppError(
        "Course progress not found",
        404
      );

    }

    // ================= COMPLETE ALL =================

    courseProgress.lectureProgress.forEach(
      (progress) => {

        progress.isCompleted = true;

      }
    );

    courseProgress.isCompleted = true;

    courseProgress.completionPercentage =
      100;

    await courseProgress.save();

    res.status(200).json({
      success: true,

      message:
        "Course marked as completed",

      data: courseProgress,
    });

  });

/**
 * Reset course progress
 * @route PATCH /api/v1/progress/:courseId/reset
 */
export const resetCourseProgress =
  catchAsync(async (req, res) => {

    const { courseId } =
      req.params;

    const courseProgress =
      await CourseProgress.findOne({
        course: courseId,
        user: req.id,
      });

    if (!courseProgress) {

      throw new AppError(
        "Course progress not found",
        404
      );

    }

    // ================= RESET =================

    courseProgress.lectureProgress.forEach(
      (progress) => {

        progress.isCompleted = false;

        progress.watchTime = 0;

      }
    );

    courseProgress.isCompleted = false;

    courseProgress.completionPercentage =
      0;

    await courseProgress.save();

    res.status(200).json({
      success: true,

      message:
        "Course progress reset successfully",

      data: courseProgress,
    });

  });