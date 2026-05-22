import Razorpay from "razorpay";
import crypto from "crypto";

import Course from "../models/course.model.js";
import CoursePurchase from "../models/coursePurchase.model.js";
import { User } from "../models/user.model.js";

import { catchAsync } from "../middleware/error.middleware.js";
import { AppError } from "../middleware/error.middleware.js";

// ================= RAZORPAY INSTANCE =================

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret:
    process.env.RAZORPAY_KEY_SECRET,
});

// ================= CREATE ORDER =================

export const initiateStripeCheckout =
  catchAsync(async (req, res) => {

    const { courseId } = req.body;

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

    // ================= CHECK EXISTING PURCHASE =================

    const existingPurchase =
      await CoursePurchase.findOne({
        user: req.id,
        course: courseId,
        status: "completed",
      });

    if (existingPurchase) {

      throw new AppError(
        "Already enrolled",
        400
      );

    }

    // ================= CREATE RAZORPAY ORDER =================

    const options = {
      amount:
        Number(course.price) * 100,

      currency: "INR",

      receipt:
        `receipt_${Date.now()}`,
    };

    const order =
      await razorpay.orders.create(
        options
      );

    // ================= CREATE PENDING PURCHASE =================

    const purchase =
      await CoursePurchase.create({
        course: courseId,

        user: req.id,

        amount: course.price,

        currency: "INR",

        status: "pending",

        paymentMethod:
          "razorpay",

        paymentId: order.id,
      });

    res.status(200).json({
      success: true,

      data: {
        orderId: order.id,

        amount: order.amount,

        currency:
          order.currency,

        key:
          process.env
            .RAZORPAY_KEY_ID,

        course,

        purchaseId:
          purchase._id,
      },
    });

  });

// ================= VERIFY PAYMENT =================

export const handleStripeWebhook =
  catchAsync(async (req, res) => {

    const {
      razorpay_order_id,

      razorpay_payment_id,

      razorpay_signature,
    } = req.body;

    // ================= VERIFY SIGNATURE =================

    const generatedSignature =
      crypto
        .createHmac(
          "sha256",
          process.env
            .RAZORPAY_KEY_SECRET
        )
        .update(
          `${razorpay_order_id}|${razorpay_payment_id}`
        )
        .digest("hex");

    if (
      generatedSignature !==
      razorpay_signature
    ) {

      throw new AppError(
        "Payment verification failed",
        400
      );

    }

    // ================= FIND PURCHASE =================

    const purchase =
      await CoursePurchase.findOne({
        paymentId:
          razorpay_order_id,
      });

    if (!purchase) {

      throw new AppError(
        "Purchase not found",
        404
      );

    }

    // ================= AVOID DUPLICATES =================

    if (
      purchase.status ===
      "completed"
    ) {

      return res.status(200).json({
        success: true,
      });

    }

    // ================= UPDATE PURCHASE =================

    purchase.status =
      "completed";

    purchase.paymentId =
      razorpay_payment_id;

    await purchase.save();

    // ================= ENROLL USER =================

    await User.findByIdAndUpdate(
      purchase.user,
      {
        $addToSet: {
          enrolledCourses: {
            course:
              purchase.course,

            enrolledAt:
              new Date(),
          },
        },
      }
    );

    // ================= ADD STUDENT TO COURSE =================

    await Course.findByIdAndUpdate(
      purchase.course,
      {
        $addToSet: {
          enrolledStudents:
            purchase.user,
        },
      }
    );

    res.status(200).json({
      success: true,
      message:
        "Payment successful",
    });

  });

// ================= COURSE + PURCHASE STATUS =================

export const getCoursePurchaseStatus =
  catchAsync(async (req, res) => {

    const { courseId } =
      req.params;

    const course =
      await Course.findById(
        courseId
      )
        .populate(
          "instructor",
          "name email"
        )
        .populate("lectures");

    if (!course) {

      throw new AppError(
        "Course not found",
        404
      );

    }

    const purchased =
      await CoursePurchase.findOne({
        user: req.id,
        course: courseId,
        status: "completed",
      });

    res.status(200).json({
      success: true,

      data: {
        course,

        isPurchased:
          !!purchased,
      },
    });

  });

// ================= GET PURCHASED COURSES =================

export const getPurchasedCourses =
  catchAsync(async (req, res) => {

    const purchases =
      await CoursePurchase.find({
        user: req.id,
        status: "completed",
      }).populate({
        path: "course",

        populate: {
          path: "instructor",

          select:
            "name email",
        },
      });

    const courses =
      purchases.map(
        (purchase) =>
          purchase.course
      );

    res.status(200).json({
      success: true,

      data: courses,
    });

  });