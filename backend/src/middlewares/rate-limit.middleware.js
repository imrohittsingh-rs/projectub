import { rateLimit } from "express-rate-limit";
import { ApiError } from "../utils/api-error.js";

const createLimiter = ({ windowMs, max, message }) =>
  rateLimit({
    windowMs,
    limit: max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res, next) => next(new ApiError(429, message)),
  });

const FIFTEEN_MINUTES = 15 * 60 * 1000;

export const contactRateLimiter = createLimiter({
  windowMs: FIFTEEN_MINUTES,
  max: 5,
  message: "Too many messages sent. Please wait a few minutes and try again.",
});

export const authRateLimiter = createLimiter({
  windowMs: FIFTEEN_MINUTES,
  max: 10,
  message: "Too many authentication attempts. Please try again later.",
});

export const emailActionRateLimiter = createLimiter({
  windowMs: FIFTEEN_MINUTES,
  max: 5,
  message: "Too many email requests. Please wait a few minutes and try again.",
});

export const refreshRateLimiter = createLimiter({
  windowMs: FIFTEEN_MINUTES,
  max: 30,
  message: "Too many session refresh requests. Please try again later.",
});
