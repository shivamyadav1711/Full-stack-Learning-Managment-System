import Course from "../models/course.model.js";
import CoursePurchase from "../models/coursePurchase.model.js";

import { catchAsync } from "../middleware/error.middleware.js";

export const getInstructorDashboard =
  catchAsync(async (req, res) => {

    // FIND ALL COURSES OF INSTRUCTOR
    const courses = await Course.find({
      instructor: req.id,
    });

    const courseIds = courses.map(
      (course) => course._id
    );

    // FIND PURCHASES
    const purchases =
      await CoursePurchase.find({
        course: {
          $in: courseIds,
        },
      })
        .populate(
          "user",
          "name email"
        )
        .populate(
          "course",
          "title"
        )
        .sort({
          createdAt: -1,
        });

    // TOTAL COURSES
    const totalCourses =
      courses.length;

    // TOTAL STUDENTS
    const totalStudents =
      purchases.length;

    // TOTAL REVENUE
    const totalRevenue =
      purchases.reduce(
        (acc, item) =>
          acc + item.amount,
        0
      );

    res.status(200).json({

      success: true,

      data: {
        totalCourses,
        totalStudents,
        totalRevenue,

        recentEnrollments:
          purchases,
      },

    });

  });