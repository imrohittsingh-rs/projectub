import { Router } from "express";
import { submitContactForm } from "../controllers/contact.controllers.js";
import { contactRateLimiter } from "../middlewares/rate-limit.middleware.js";
import { validate } from "../middlewares/validator.middleware.js";
import { contactValidator } from "../validators/index.js";

const router = Router();

router
  .route("/")
  .post(contactRateLimiter, contactValidator(), validate, submitContactForm);

export default router;
