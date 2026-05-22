import Course from "../models/course.model.js";
import Lecture from "../models/lecture.model.js";
import { User } from "../models/user.model.js";
import CoursePurchase from "../models/coursePurchase.model.js";
import {
  deleteMediaFromCloudinary,
  uploadMedia,
} from "../utils/cloudinary.js";

import { catchAsync } from "../middleware/error.middleware.js";
import { AppError } from "../middleware/error.middleware.js";

/**
 * CREATE COURSE
 */
export const createNewCourse =
  catchAsync(async (req, res) => {

    const {
      title,
      subtitle,
      description,
      category,
      level,
      price,
    } = req.body;

    let thumbnail;

    if (req.file) {

      const result =
        await uploadMedia(req.file.path);

      thumbnail =
        result?.secure_url ||
        req.file.path;

    } else {

      throw new AppError(
        "Course thumbnail is required",
        400
      );

    }

    const course =
      await Course.create({

        title,
        subtitle,
        description,
        category,
        level,
        price,
        thumbnail,

        instructor: req.id,

        isPublished: true,

      });

    await User.findByIdAndUpdate(
      req.id,
      {
        $push: {
          createdCourses:
            course._id,
        },
      }
    );

    res.status(201).json({

      success: true,

      message:
        "Course created successfully",

      data: course,

    });

  });

/**
 * SEARCH COURSES
 */
export const searchCourses =
  catchAsync(async (req, res) => {

    const {
      query = "",
      categories = [],
      level,
      priceRange,
      sortBy = "newest",
    } = req.query;

    const searchCriteria = {

      isPublished: true,

      $or: [
        {
          title: {
            $regex: query,
            $options: "i",
          },
        },
        {
          subtitle: {
            $regex: query,
            $options: "i",
          },
        },
        {
          description: {
            $regex: query,
            $options: "i",
          },
        },
      ],

    };

    if (categories.length > 0) {

      searchCriteria.category = {
        $in: categories,
      };

    }

    if (level) {

      searchCriteria.level =
        level;

    }

    if (priceRange) {

      const [min, max] =
        priceRange.split("-");

      searchCriteria.price = {
        $gte: min || 0,
        $lte: max || Infinity,
      };

    }

    const sortOptions = {};

    switch (sortBy) {

      case "price-low":
        sortOptions.price = 1;
        break;

      case "price-high":
        sortOptions.price = -1;
        break;

      case "oldest":
        sortOptions.createdAt = 1;
        break;

      default:
        sortOptions.createdAt = -1;

    }

    const courses =
      await Course.find(searchCriteria)

        .populate({
          path: "instructor",
          select: "name avatar",
        })

        .sort(sortOptions);

    res.status(200).json({

      success: true,

      count: courses.length,

      data: courses,

    });

  });

/**
 * GET PUBLISHED COURSES
 */
/**
 * GET PUBLISHED COURSES
 */
export const getPublishedCourses =
  catchAsync(async (req, res) => {

    console.log("USER ID:", req.id);

    const page =
      parseInt(req.query.page) || 1;

    const limit =
      parseInt(req.query.limit) || 10;

    const skip =
      (page - 1) * limit;

    // GET ALL PUBLISHED COURSES
    const [courses, total] =
      await Promise.all([

        Course.find({
          isPublished: true,
        })

          .populate({
            path: "instructor",
            select: "name avatar",
          })

          .sort({
            createdAt: -1,
          })

          .skip(skip)

          .limit(limit),

        Course.countDocuments({
          isPublished: true,
        }),

      ]);

    // DEFAULT EMPTY ARRAY
    let purchasedCourseIds = [];

    // CHECK IF USER LOGGED IN
    if (req.id) {

      const purchases =
        await CoursePurchase.find({

          user: req.id,

          status: "completed",

        });

      purchasedCourseIds =
        purchases.map(
          (purchase) =>
            purchase.course.toString()
        );

      console.log(
        "PURCHASED IDS:",
        purchasedCourseIds
      );

    }

    // ADD PURCHASED FIELD
    const updatedCourses =
      courses.map((course) => {

        const isPurchased =
          purchasedCourseIds.includes(
            course._id.toString()
          );

        return {

          ...course.toObject(),

          purchased: isPurchased,

          // HIDE PRICE IF PURCHASED
          price: isPurchased
            ? 0
            : course.price,

        };

      });

    res.status(200).json({

      success: true,

      data: updatedCourses,

      pagination: {
        page,
        limit,
        total,
        pages:
          Math.ceil(total / limit),
      },

    });

  });
/**
 * GET MY CREATED COURSES
 */
export const getMyCreatedCourses =
  catchAsync(async (req, res) => {

    const courses =
      await Course.find({
        instructor: req.id,
      }).populate({
        path: "enrolledStudents",
        select: "name avatar",
      });

    res.status(200).json({

      success: true,

      count: courses.length,

      data: courses,

    });

  });

/**
 * UPDATE COURSE
 */
export const updateCourseDetails =
  catchAsync(async (req, res) => {

    const { courseId } =
      req.params;

    const {
      title,
      subtitle,
      description,
      category,
      level,
      price,
    } = req.body;

    const course =
      await Course.findById(courseId);

    if (!course) {

      throw new AppError(
        "Course not found",
        404
      );

    }

    if (
      course.instructor.toString() !==
      req.id.toString()
    ) {

      throw new AppError(
        "Not authorized",
        403
      );

    }

    let thumbnail;

    if (req.file) {

      if (course.thumbnail) {

        await deleteMediaFromCloudinary(
          course.thumbnail
        );

      }

      const result =
        await uploadMedia(req.file.path);

      thumbnail =
        result?.secure_url ||
        req.file.path;

    }

    const updatedCourse =
      await Course.findByIdAndUpdate(

        courseId,

        {
          title,
          subtitle,
          description,
          category,
          level,
          price,

          ...(thumbnail && {
            thumbnail,
          }),

        },

        {
          new: true,
          runValidators: true,
        }

      );

    res.status(200).json({

      success: true,

      message:
        "Course updated successfully",

      data: updatedCourse,

    });

  });

/**
 * GET COURSE DETAILS
 */
export const getCourseDetails =
  catchAsync(async (req, res) => {

    const course =
      await Course.findById(
        req.params.courseId
      )

        .populate({
          path: "instructor",
          select:
            "name avatar bio",
        })

        .populate({
          path: "lectures",
          select:
            "title description videoUrl duration isPreview order",
        });

    if (!course) {

      throw new AppError(
        "Course not found",
        404
      );

    }

    res.status(200).json({

      success: true,

      data: {
        ...course.toJSON(),
        averageRating:
          course.averageRating,
      },

    });

  });

/**
 * ADD LECTURE
 */
export const addLectureToCourse =
  catchAsync(async (req, res) => {

    const {
      title,
      description,
      isPreview,
    } = req.body;

    const { courseId } =
      req.params;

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

    if (
      course.instructor.toString() !==
      req.id.toString()
    ) {

      throw new AppError(
        "Not authorized",
        403
      );

    }

    if (!req.file) {

      throw new AppError(
        "Video file required",
        400
      );

    }

    const result =
      await uploadMedia(req.file.path);

    if (!result) {

      throw new AppError(
        "Video upload failed",
        500
      );

    }

    const lecture =
      await Lecture.create({

        title,
        description,
        isPreview,

        order:
          course.lectures.length + 1,

        videoUrl:
          result?.secure_url ||
          req.file.path,

        publicId:
          result?.public_id ||
          req.file.path,

        duration:
          result?.duration || 0,

      });

    course.lectures.push(
      lecture._id
    );

    await course.save();

    res.status(201).json({

      success: true,

      message:
        "Lecture added successfully",

      data: lecture,

    });

  });

/**
 * GET COURSE LECTURES
 */
export const getCourseLectures =
  catchAsync(async (req, res) => {

    const course =
      await Course.findById(
        req.params.courseId
      ).populate({

        path: "lectures",

        select:
          "title description videoUrl duration isPreview order",

        options: {
          sort: {
            order: 1,
          },
        },

      });

    if (!course) {

      throw new AppError(
        "Course not found",
        404
      );

    }

    const isEnrolled =
      course.enrolledStudents.some(
        (student) =>
          student.toString() ===
          req.id?.toString()
      );

    const isInstructor =
      course.instructor.toString() ===
      req.id?.toString();

    let lectures =
      course.lectures;

    if (
      !isEnrolled &&
      !isInstructor
    ) {

      lectures =
        lectures.filter(
          (lecture) =>
            lecture.isPreview
        );

    }

    res.status(200).json({

      success: true,

      data: {
        lectures,
        isEnrolled,
        isInstructor,
      },

    });

  });

/**
 * DELETE COURSE
 */
export const deleteCourse =
  catchAsync(async (req, res) => {

    const { courseId } =
      req.params;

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

    if (
      course.instructor.toString() !==
      req.id.toString()
    ) {

      throw new AppError(
        "Not authorized to delete this course",
        403
      );

    }

    if (course.thumbnail) {

      await deleteMediaFromCloudinary(
        course.thumbnail
      );

    }

    if (
      course.lectures &&
      course.lectures.length > 0
    ) {

      const lectures =
        await Lecture.find({
          _id: {
            $in: course.lectures,
          },
        });

      for (const lecture of lectures) {

        if (lecture.publicId) {

          await deleteMediaFromCloudinary(
            lecture.publicId
          );

        }

      }

      await Lecture.deleteMany({
        _id: {
          $in: course.lectures,
        },
      });

    }

    await User.findByIdAndUpdate(
      req.id,
      {
        $pull: {
          createdCourses:
            course._id,
        },
      }
    );

    await Course.findByIdAndDelete(
      courseId
    );

    res.status(200).json({

      success: true,

      message:
        "Course deleted successfully",

    });

  });

/**
 * ADD REVIEW
 */
export const addReview =
  catchAsync(async (req, res) => {

    const {
      rating,
      comment,
    } = req.body;

    const { courseId } =
      req.params;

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

    const alreadyReviewed =
      course.reviews.find(
        (review) =>
          review.user.toString() ===
          req.id.toString()
      );

    if (alreadyReviewed) {

      throw new AppError(
        "You already reviewed this course",
        400
      );

    }

    course.reviews.push({

      user: req.id,

      name:
        req.user?.name ||
        "User",

      rating,

      comment,

    });

    await course.save();

    res.status(201).json({

      success: true,

      message:
        "Review added successfully",

      data: course.reviews,

    });

  });

/**
 * EDIT REVIEW
 */
export const editReview =
  catchAsync(async (req, res) => {

    const { courseId, reviewId } =
      req.params;

    const {
      rating,
      comment,
    } = req.body;

    const course =
      await Course.findById(courseId);

    if (!course) {

      throw new AppError(
        "Course not found",
        404
      );

    }

    const review =
      course.reviews.id(reviewId);

    if (!review) {

      throw new AppError(
        "Review not found",
        404
      );

    }

    if (
      review.user.toString() !==
      req.id.toString()
    ) {

      throw new AppError(
        "Not authorized",
        403
      );

    }

    review.rating = rating;
    review.comment = comment;

    await course.save();

    res.status(200).json({

      success: true,

      message:
        "Review updated successfully",

      data: course.reviews,

    });

  });

/**
 * DELETE REVIEW
 */
export const deleteReview =
  catchAsync(async (req, res) => {

    const { courseId, reviewId } =
      req.params;

    const course =
      await Course.findById(courseId);

    if (!course) {

      throw new AppError(
        "Course not found",
        404
      );

    }

    const review =
      course.reviews.id(reviewId);

    if (!review) {

      throw new AppError(
        "Review not found",
        404
      );

    }

    if (
      review.user.toString() !==
      req.id.toString()
    ) {

      throw new AppError(
        "Not authorized",
        403
      );

    }

    review.deleteOne();

    await course.save();

    res.status(200).json({

      success: true,

      message:
        "Review deleted successfully",

      data: course.reviews,

    });

  });

/**
 * ADD COMMENT
 */
export const addComment =
  catchAsync(async (req, res) => {

    const { text } =
      req.body;

    const { courseId } =
      req.params;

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

    course.comments.push({

      user: req.id,

      name:
        req.user?.name ||
        "User",

      text,

    });

    await course.save();

    res.status(201).json({

      success: true,

      message:
        "Comment added successfully",

      data: course.comments,

    });

  });

/**
 * EDIT COMMENT
 */
export const editComment =
  catchAsync(async (req, res) => {

    const { courseId, commentId } =
      req.params;

    const { text } =
      req.body;

    const course =
      await Course.findById(courseId);

    if (!course) {

      throw new AppError(
        "Course not found",
        404
      );

    }

    const comment =
      course.comments.id(commentId);

    if (!comment) {

      throw new AppError(
        "Comment not found",
        404
      );

    }

    if (
      comment.user.toString() !==
      req.id.toString()
    ) {

      throw new AppError(
        "Not authorized",
        403
      );

    }

    comment.text = text;

    await course.save();

    res.status(200).json({

      success: true,

      message:
        "Comment updated successfully",

      data: course.comments,

    });

  });

/**
 * DELETE COMMENT
 */
export const deleteComment =
  catchAsync(async (req, res) => {

    const { courseId, commentId } =
      req.params;

    const course =
      await Course.findById(courseId);

    if (!course) {

      throw new AppError(
        "Course not found",
        404
      );

    }

    const comment =
      course.comments.id(commentId);

    if (!comment) {

      throw new AppError(
        "Comment not found",
        404
      );

    }

    if (
      comment.user.toString() !==
      req.id.toString()
    ) {

      throw new AppError(
        "Not authorized",
        403
      );

    }

    comment.deleteOne();

    await course.save();

    res.status(200).json({

      success: true,

      message:
        "Comment deleted successfully",

      data: course.comments,

    });

  });

