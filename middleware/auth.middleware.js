import jwt from "jsonwebtoken";

import { AppError } from "./error.middleware.js";

import { catchAsync } from "./error.middleware.js";

import { User } from "../models/user.model.js";

// ================= AUTH MIDDLEWARE =================

export const isAuthenticated =
  catchAsync(

    async (
      req,
      res,
      next
    ) => {

      let token;

      /*
        CHECK TOKEN FROM:
        1. Cookies
        2. Authorization Header
      */

      // COOKIE TOKEN
      if (
        req.cookies &&
        req.cookies.token
      ) {

        token =
          req.cookies.token;

      }

      // HEADER TOKEN
      else if (
        req.headers
          .authorization &&
        req.headers.authorization.startsWith(
          "Bearer"
        )
      ) {

        token =
          req.headers.authorization.split(
            " "
          )[1];

      }

      // NO TOKEN
      if (!token) {

        throw new AppError(
          "You are not logged in. Please log in to get access.",
          401
        );

      }

      try {

        // VERIFY TOKEN
        const decoded =
          jwt.verify(
            token,
            process.env.JWT_SECRET
          );

        /*
          TOKEN CONTAINS:
          {
            id: userId
          }
        */

        const userId =
          decoded.id ||
          decoded.userId;

        // FIND USER
        const user =
          await User.findById(
            userId
          );

        // USER NOT FOUND
        if (!user) {

          // CLEAR INVALID COOKIE
          res.clearCookie(
            "token",
            {
              httpOnly: true,
              secure: false,
              sameSite: "lax",
            }
          );

          throw new AppError(
            "User not found. Please login again.",
            401
          );

        }

        // ATTACH USER
        req.user = user;

        // IMPORTANT FIX
        req.id =
          user._id.toString();

        next();

      } catch (error) {

        if (
          error.name ===
          "JsonWebTokenError"
        ) {

          throw new AppError(
            "Invalid token. Please log in again.",
            401
          );

        }

        if (
          error.name ===
          "TokenExpiredError"
        ) {

          throw new AppError(
            "Your token has expired. Please log in again.",
            401
          );

        }

        throw error;

      }

    }
  );

// ================= ROLE MIDDLEWARE =================

export const restrictTo =
  (...roles) => {

    return catchAsync(

      async (
        req,
        res,
        next
      ) => {

        if (
          !roles.includes(
            req.user.role
          )
        ) {

          throw new AppError(
            "You do not have permission to perform this action",
            403
          );

        }

        next();

      }
    );

  };

// ================= OPTIONAL AUTH =================

export const optionalAuth =
  catchAsync(

    async (
      req,
      res,
      next
    ) => {

      try {

        let token;

        // COOKIE TOKEN
        if (
          req.cookies &&
          req.cookies.token
        ) {

          token =
            req.cookies.token;

        }

        // HEADER TOKEN
        else if (
          req.headers
            .authorization &&
          req.headers.authorization.startsWith(
            "Bearer"
          )
        ) {

          token =
            req.headers.authorization.split(
              " "
            )[1];

        }

        if (token) {

          const decoded =
            jwt.verify(
              token,
              process.env.JWT_SECRET
            );

          req.id =
            (
              decoded.id ||
              decoded.userId
            ).toString();

        }

        next();

      } catch (error) {

        next();

      }

    }
  );