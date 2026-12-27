import { Router } from "express";
import {
  handleUserRegister,
  handleUserLogin,
  handleUserLogout,
  getCurrentUser,
  updateAvatar,
  verifyEmail,
  resendEmailVerification,
  refreshAccessToken,
  forgotPasswordRequest,
  resetPassword,
  changeCurrentPassword,
} from "../controllers/auth.contollers.js";
import { validate } from "../middlewares/validator.middleware.js";
import {
  userRegisterValidator,
  userLoginValidator,
  userChangeCurrentPasswordValidator,
  userForgotPasswordValidator,
  userResetPasswordValidator,
} from "../validators/index.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { upload, uploadAvatar } from "../middlewares/multer.middleware.js";
import {
  authRateLimiter,
  emailActionRateLimiter,
  refreshRateLimiter,
} from "../middlewares/rate-limit.middleware.js";

const router = Router();

// unsecured routes
router.post(
  "/register",
  authRateLimiter,
  upload.single("avatar"),
  userRegisterValidator(),
  validate,
  handleUserRegister,
);
router.post(
  "/login",
  authRateLimiter,
  userLoginValidator(),
  validate,
  handleUserLogin,
);
router.get("/verify-email/:verificationToken", verifyEmail);
router.post("/refresh-token", refreshRateLimiter, refreshAccessToken);
router.post(
  "/forgot-password",
  emailActionRateLimiter,
  userForgotPasswordValidator(),
  validate,
  forgotPasswordRequest,
);
router.post(
  "/reset-password/:resetToken",
  authRateLimiter,
  userResetPasswordValidator(),
  validate,
  resetPassword,
);

// secured routes
router.post("/logout", verifyJWT, handleUserLogout);
router.get("/current-user", verifyJWT, getCurrentUser);
router.put("/avatar", verifyJWT, uploadAvatar.single("avatar"), updateAvatar);
router.post(
  "/change-password",
  verifyJWT,
  authRateLimiter,
  userChangeCurrentPasswordValidator(),
  validate,
  changeCurrentPassword,
);
router.post(
  "/resend-verification-email",
  verifyJWT,
  emailActionRateLimiter,
  resendEmailVerification,
);

export default router;
