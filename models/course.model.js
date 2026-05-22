import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    // FIXED HERE
    comment: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const commentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    text: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Course title is required"],
      trim: true,
      maxLength: [100, "Course title cannot exceed 100 characters"],
    },

    subtitle: {
      type: String,
      trim: true,
      maxLength: [200, "Course subtitle cannot exceed 200 characters"],
    },

    description: {
      type: String,
      trim: true,
    },

    category: {
      type: String,
      required: [true, "Course category is required"],
      trim: true,
    },

    level: {
      type: String,

      enum: {
        values: ["beginner", "intermediate", "advanced"],

        message: "Please select a valid course level",
      },

      default: "beginner",
    },

    price: {
      type: Number,

      required: [true, "Course price is required"],

      min: [0, "Course price must be non-negative"],
    },

    thumbnail: {
      type: String,

      required: [true, "Course thumbnail is required"],
    },

    enrolledStudents: [
      {
        type: mongoose.Schema.Types.ObjectId,

        ref: "User",
      },
    ],

    lectures: [
      {
        type: mongoose.Schema.Types.ObjectId,

        ref: "Lecture",
      },
    ],

    reviews: [reviewSchema],

    comments: [commentSchema],

    instructor: {
      type: mongoose.Schema.Types.ObjectId,

      ref: "User",

      required: [true, "Course instructor is required"],
    },

    isPublished: {
      type: Boolean,

      default: false,
    },

    totalDuration: {
      type: Number,

      default: 0,
    },

    totalLectures: {
      type: Number,

      default: 0,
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

courseSchema.virtual("averageRating").get(function () {

  if (!this.reviews || this.reviews.length === 0) {
    return 0;
  }

  const total =
    this.reviews.reduce(
      (acc, item) => acc + item.rating,
      0
    );

  return (
    total / this.reviews.length
  ).toFixed(1);

});

courseSchema.pre("save", function (next) {

  if (this.lectures) {
    this.totalLectures =
      this.lectures.length;
  }

  next();

});

const Course = mongoose.model(
  "Course",
  courseSchema
);

export default Course;