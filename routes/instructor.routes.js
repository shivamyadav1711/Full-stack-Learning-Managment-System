import express from "express";

import Course from "../models/course.model.js";

import Purchase from "../models/coursePurchase.model.js";



import { isAuthenticated } from "../middleware/auth.middleware.js";

const router = express.Router();

// ================= INSTRUCTOR DASHBOARD =================

router.get(
  "/dashboard",
  isAuthenticated,
  async (req, res) => {

    try {

      const instructorId =
        req.user._id;

      // ================= GET COURSES =================

      const courses =
        await Course.find({
          instructor: instructorId,
        });

      // ================= TOTAL COURSES =================

      const totalCourses =
        courses.length;

      // ================= COURSE IDS =================

      const courseIds =
        courses.map(
          (course) => course._id
        );

      // ================= PURCHASES =================

      const purchases =
        await Purchase.find({
          courseId: {
            $in: courseIds,
          },
        });

      // ================= TOTAL STUDENTS =================

      const totalStudents =
        purchases.length;

      // ================= TOTAL REVENUE =================

      const totalRevenue =
        purchases.reduce(
          (acc, item) =>
            acc + item.amount,
          0
        );

      // ================= RESPONSE =================

      res.status(200).json({

        success: true,

        data: {

          totalCourses,

          totalStudents,

          totalRevenue,

          courses,

        },

      });

    } catch (error) {

      console.log(error);

      res.status(500).json({

        success: false,

        message:
          "Failed to load dashboard",

      });

    }

  }
);

export default router;

