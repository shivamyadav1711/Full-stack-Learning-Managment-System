import jwt from "jsonwebtoken";
import { User } from  "../models/user.model.js";

export const generateToken = async (
  res,
  userId,
  message
) => {

  // CREATE TOKEN
  const token = jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );

  // GET USER
  const user = await User.findById(
    userId
  ).select("-password");

  // SET COOKIE
  res.cookie("token", token, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    maxAge:
      7 * 24 * 60 * 60 * 1000,
  });

  // SEND RESPONSE
  return res.status(200).json({
    success: true,
    message,
    token,
    user,
  });
};