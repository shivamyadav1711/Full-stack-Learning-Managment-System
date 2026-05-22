import "dotenv/config";

import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import hpp from "hpp";
import rateLimit from "express-rate-limit";
import path from "path";

import connectDB from "./database/db.js";

import userRoute from "./routes/user.route.js";
import courseRoute from "./routes/course.route.js";
import mediaRoute from "./routes/media.route.js";
import purchaseRoute from "./routes/purchaseCourse.route.js";
import courseProgressRoute from "./routes/courseProgress.route.js";
import razorpayRoute from "./routes/razorpay.routes.js";
import healthRoute from "./routes/health.routes.js";
import lectureRoute from "./routes/lecture.route.js";
import certificateRoute from "./routes/certificate.routes.js";
import instructorRoute from "./routes/instructor.routes.js";

// AI ROUTES
import aiRoutes from "./routes/ai.route.js";

await connectDB();

const app = express();

const PORT = process.env.PORT || 8000;

// ================= CORS =================

app.use(
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  })
);

// ================= STRIPE / RAZORPAY WEBHOOK =================
// IMPORTANT: MUST COME BEFORE express.json()

app.use(
  "/api/v1/purchase/webhook",
  express.raw({
    type: "application/json",
  })
);

// ================= SECURITY =================

app.use(helmet());

app.use(hpp());

// ================= RATE LIMIT =================

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message:
    "Too many requests from this IP",
});

app.use("/api", limiter);

// ================= LOGGER =================

if (
  process.env.NODE_ENV ===
  "development"
) {
  app.use(morgan("dev"));
}

// ================= BODY PARSER =================

app.use(
  express.json({
    limit: "10mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  })
);

app.use(cookieParser());

// ================= STATIC FOLDER =================

app.use(
  "/uploads",
  express.static(
    path.join(
      process.cwd(),
      "uploads"
    )
  )
);

// ================= API ROUTES =================

// USER ROUTES
app.use(
  "/api/v1/user",
  userRoute
);

// COURSE ROUTES
app.use(
  "/api/v1/courses",
  courseRoute
);

// MEDIA ROUTES
app.use(
  "/api/v1/media",
  mediaRoute
);

// PURCHASE ROUTES
app.use(
  "/api/v1/purchase",
  purchaseRoute
);

// COURSE PROGRESS ROUTES
app.use(
  "/api/v1/progress",
  courseProgressRoute
);

// RAZORPAY ROUTES
app.use(
  "/api/v1/razorpay",
  razorpayRoute
);

// LECTURE ROUTES
app.use(
  "/api/v1/lecture",
  lectureRoute
);

// CERTIFICATE ROUTES
app.use(
  "/api/v1/certificate",
  certificateRoute
);

// INSTRUCTOR ROUTES
app.use(
  "/api/v1/instructor",
  instructorRoute
);

// AI ROUTES
app.use(
  "/api/v1/ai",
  aiRoutes
);

// HEALTH ROUTE
app.use(
  "/health",
  healthRoute
);

// ================= FORGOT PASSWORD TEST =================
// Example:
// POST http://localhost:8000/api/v1/user/forgot-password
//
// BODY:
// {
//   "email": "test@gmail.com"
// }
//
// RESET PASSWORD:
// POST http://localhost:8000/api/v1/user/reset-password/:token
//
// BODY:
// {
//   "password": "newpassword123"
// }

// ================= 404 HANDLER =================

app.use((req, res) => {
  res.status(404).json({
    status: "error",
    message: "Route not found",
  });
});

// ================= GLOBAL ERROR HANDLER =================

app.use(
  (err, req, res, next) => {
    console.error(err);

    res
      .status(
        err.statusCode || 500
      )
      .json({
        status: "error",
        message:
          err.message ||
          "Internal server error",
      });
  }
);

// ================= START SERVER =================

app.listen(PORT, () => {
  console.log(
    `✅ Server running on port ${PORT}`
  );
});