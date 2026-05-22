import mongoose from "mongoose";

const coursePurchaseSchema =
  new mongoose.Schema(
    {
      course: {
        type:
          mongoose.Schema.Types.ObjectId,

        ref: "Course",

        required: [
          true,
          "Course reference is required",
        ],
      },

      user: {
        type:
          mongoose.Schema.Types.ObjectId,

        ref: "User",

        required: [
          true,
          "User reference is required",
        ],
      },

      amount: {
        type: Number,

        required: [
          true,
          "Purchase amount is required",
        ],

        min: [
          0,
          "Amount must be non-negative",
        ],
      },

      currency: {
        type: String,

        required: [
          true,
          "Currency is required",
        ],

        uppercase: true,

        default: "INR",
      },

      status: {
        type: String,

        enum: {
          values: [
            "pending",
            "completed",
            "failed",
            "refunded",
          ],

          message:
            "Please select a valid status",
        },

        default: "pending",
      },

      paymentMethod: {
        type: String,

        enum: {
          values: [
            "razorpay",
            "paypal",
            "manual",
          ],

          message:
            "Please select a valid payment method",
        },

        required: [
          true,
          "Payment method is required",
        ],

        default: "razorpay",
      },

      paymentId: {
        type: String,

        default: "",

        index: true,
      },

      refundId: {
        type: String,
      },

      refundAmount: {
        type: Number,

        min: [
          0,
          "Refund amount must be non-negative",
        ],
      },

      refundReason: {
        type: String,
      },

      metadata: {
        type: Map,

        of: String,
      },
    },

    {
      timestamps: true,

      toJSON: {
        virtuals: true,
      },

      toObject: {
        virtuals: true,
      },
    }
  );

// ================= INDEXES =================

// Prevent duplicate purchases
coursePurchaseSchema.index(
  {
    user: 1,
    course: 1,
  },
  {
    unique: false,
  }
);

coursePurchaseSchema.index({
  status: 1,
});

coursePurchaseSchema.index({
  createdAt: -1,
});

// ================= REFUNDABLE CHECK =================

coursePurchaseSchema.virtual(
  "isRefundable"
).get(function () {

  if (
    this.status !==
    "completed"
  ) {

    return false;

  }

  const thirtyDaysAgo =
    new Date(
      Date.now() -
        30 *
          24 *
          60 *
          60 *
          1000
    );

  return (
    this.createdAt >
    thirtyDaysAgo
  );

});

// ================= PROCESS REFUND =================

coursePurchaseSchema.methods.processRefund =
  async function (
    reason,
    amount
  ) {

    this.status =
      "refunded";

    this.refundReason =
      reason;

    this.refundAmount =
      amount || this.amount;

    return this.save();

  };

const CoursePurchase =
  mongoose.model(
    "CoursePurchase",
    coursePurchaseSchema
  );

export default CoursePurchase;