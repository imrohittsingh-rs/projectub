import { body, query, oneOf } from "express-validator";
import {
  AvailableTaskStatus,
  AvailableUserRole,
  AvailableProjectEventTypes,
  AvailableCalendarViews,
  AvailableCalendarReminderTargets,
} from "../utils/constants.js";

const userRegisterValidator = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Invalid email address"),
    body("username")
      .trim()
      .notEmpty()
      .withMessage("Username is required")
      .isLowercase()
      .withMessage("Username must be in lowercase")
      .isLength({ min: 3, max: 20 })
      .withMessage("Username must be between 3 and 20 characters"),
    body("fullName")
      .trim()
      .notEmpty()
      .withMessage("Full name is required")
      .isLength({ min: 3, max: 100 })
      .withMessage("Full name must be between 3 and 100 characters"),
    body("password")
      .trim()
      .notEmpty()
      .withMessage("Password is required")
      .isLength({ min: 8, max: 100 })
      .withMessage("Password must be between 8 and 100 characters"),
  ];
};

const userLoginValidator = () => {
  return [
    oneOf(
      [
        body("username").optional().trim().notEmpty(),
        body("email").optional().trim().isEmail(),
      ],
      { message: "A username or valid email is required" },
    ),
    body("password").trim().notEmpty().withMessage("Password is required"),
  ];
};

const createNoteValidator = () => {
  return [
    body("content")
      .trim()
      .notEmpty()
      .withMessage("Note content is required")
      .isLength({ max: 5000 })
      .withMessage("Note content must be less than 5000 characters"),
  ];
};

const userChangeCurrentPasswordValidator = () => {
  return [
    body("oldPassword")
      .trim()
      .notEmpty()
      .withMessage("Old password is required"),
    body("newPassword")
      .trim()
      .notEmpty()
      .withMessage("New password is required")
      .isLength({ min: 8, max: 100 })
      .withMessage("New password must be between 8 and 100 characters"),
  ];
};

const userForgotPasswordValidator = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Invalid email address"),
  ];
};

const userResetPasswordValidator = () => {
  return [
    body("newPassword")
      .trim()
      .notEmpty()
      .withMessage("New password is required")
      .isLength({ min: 8, max: 100 })
      .withMessage("New password must be between 8 and 100 characters"),
  ];
};

const createProjectValidator = () => {
  return [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Project name is required")
      .isLength({ min: 3, max: 100 })
      .withMessage("Project name must be between 3 and 100 characters"),
    body("description")
      .trim()
      .optional()
      .isLength({ max: 500 })
      .withMessage("Project description must be less than 500 characters"),
  ];
};

const addMemberToProjectValidator = () => {
  return [
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Invalid email address"),
    body("role")
      .trim()
      .notEmpty()
      .withMessage("Role is required")
      .isIn(AvailableUserRole)
      .withMessage(
        `Role must be one of the following: ${AvailableUserRole.join(", ")}`,
      ),
  ];
};

const createTaskValidator = () => {
  return [
    body("title")
      .trim()
      .notEmpty()
      .withMessage("Task title is required")
      .isLength({ min: 3, max: 100 })
      .withMessage("Task title must be between 3 and 100 characters"),
    body("description")
      .trim()
      .optional()
      .isLength({ max: 500 })
      .withMessage("Task description must be less than 500 characters"),
    body("assignedTo")
      .optional()
      .isMongoId()
      .withMessage("Invalid assignedTo ID"),
    body("status")
      .optional()
      .isIn(AvailableTaskStatus)
      .withMessage(
        `Status must be one of the following: ${AvailableTaskStatus.join(", ")}`,
      ),
    body("startDate")
      .optional({ nullable: true, values: "falsy" })
      .isISO8601()
      .withMessage("startDate must be a valid ISO 8601 date"),
    body("dueDate")
      .optional({ nullable: true, values: "falsy" })
      .isISO8601()
      .withMessage("dueDate must be a valid ISO 8601 date"),
  ];
};

const updateTaskValidator = () => [
  body("title")
    .optional()
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage("Task title must be between 3 and 100 characters"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage("Task description must be less than 500 characters"),
  body("assignedTo")
    .optional({ nullable: true })
    .isMongoId()
    .withMessage("Invalid assignedTo ID"),
  body("status")
    .optional()
    .isIn(AvailableTaskStatus)
    .withMessage(
      `Status must be one of the following: ${AvailableTaskStatus.join(", ")}`,
    ),
  body("startDate")
    .optional({ nullable: true })
    .custom((value) => value === null || value === "" || !Number.isNaN(Date.parse(value)))
    .withMessage("startDate must be a valid ISO 8601 date or null"),
  body("dueDate")
    .optional({ nullable: true })
    .custom((value) => value === null || value === "" || !Number.isNaN(Date.parse(value)))
    .withMessage("dueDate must be a valid ISO 8601 date or null"),
];

const createSubTaskValidator = () => {
  return [
    body("title")
      .trim()
      .notEmpty()
      .withMessage("Sub-task title is required")
      .isLength({ min: 3, max: 100 })
      .withMessage("Sub-task title must be between 3 and 100 characters"),
  ];
};

const updateSubTaskValidator = () => {
  return [
    body("title")
      .optional()
      .trim()
      .isLength({ min: 3, max: 100 })
      .withMessage("Sub-task title must be between 3 and 100 characters"),
    body("isCompleted")
      .optional()
      .isBoolean()
      .withMessage("isCompleted must be a boolean")
      .toBoolean(),
  ];
};

const contactValidator = () => {
  return [
    body("name")
      .trim()
      .notEmpty()
      .withMessage("Name is required")
      .isLength({ min: 2, max: 100 })
      .withMessage("Name must be between 2 and 100 characters"),
    body("email")
      .trim()
      .notEmpty()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Invalid email address"),
    body("subject")
      .trim()
      .notEmpty()
      .withMessage("Topic is required")
      .isLength({ max: 120 })
      .withMessage("Topic must be less than 120 characters"),
    body("message")
      .trim()
      .notEmpty()
      .withMessage("Message is required")
      .isLength({ min: 10, max: 5000 })
      .withMessage("Message must be between 10 and 5000 characters"),
  ];
};

const calendarQueryValidator = () => [
  query("view")
    .optional()
    .isIn(AvailableCalendarViews)
    .withMessage(
      `view must be one of the following: ${AvailableCalendarViews.join(", ")}`,
    ),
  query("date")
    .optional()
    .isISO8601()
    .withMessage("date must be a valid ISO 8601 date"),
  query("startDate")
    .optional()
    .isISO8601()
    .withMessage("startDate must be a valid ISO 8601 date"),
  query("endDate")
    .optional()
    .isISO8601()
    .withMessage("endDate must be a valid ISO 8601 date"),
  query("projectId")
    .optional()
    .isMongoId()
    .withMessage("Invalid projectId"),
  query("scope")
    .optional()
    .isIn(["all", "mine"])
    .withMessage("scope must be 'all' or 'mine'"),
  query("tzOffset")
    .optional()
    .isInt({ min: -840, max: 840 })
    .withMessage("tzOffset must be an integer between -840 and 840")
    .toInt(),
];

const createCalendarEventValidator = () => [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Event title is required")
    .isLength({ min: 2, max: 120 })
    .withMessage("Event title must be between 2 and 120 characters"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Event description must be less than 1000 characters"),
  body("type")
    .optional()
    .isIn(AvailableProjectEventTypes)
    .withMessage(
      `Event type must be one of the following: ${AvailableProjectEventTypes.join(", ")}`,
    ),
  body("startDate")
    .notEmpty()
    .withMessage("startDate is required")
    .isISO8601()
    .withMessage("startDate must be a valid ISO 8601 date"),
  body("endDate")
    .optional({ nullable: true })
    .custom(
      (value) => value === null || value === "" || !Number.isNaN(Date.parse(value)),
    )
    .withMessage("endDate must be a valid ISO 8601 date or null"),
  body("allDay")
    .optional()
    .isBoolean()
    .withMessage("allDay must be a boolean")
    .toBoolean(),
  body("location")
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage("location must be less than 200 characters"),
  body("attendees")
    .optional()
    .isArray()
    .withMessage("attendees must be an array of user IDs"),
  body("attendees.*")
    .optional()
    .isMongoId()
    .withMessage("Each attendee must be a valid user ID"),
];

const updateCalendarEventValidator = () => [
  body("title")
    .optional()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage("Event title must be between 2 and 120 characters"),
  body("description")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Event description must be less than 1000 characters"),
  body("type")
    .optional()
    .isIn(AvailableProjectEventTypes)
    .withMessage(
      `Event type must be one of the following: ${AvailableProjectEventTypes.join(", ")}`,
    ),
  body("startDate")
    .optional()
    .isISO8601()
    .withMessage("startDate must be a valid ISO 8601 date"),
  body("endDate")
    .optional({ nullable: true })
    .custom(
      (value) => value === null || value === "" || !Number.isNaN(Date.parse(value)),
    )
    .withMessage("endDate must be a valid ISO 8601 date or null"),
  body("allDay")
    .optional()
    .isBoolean()
    .withMessage("allDay must be a boolean")
    .toBoolean(),
  body("location")
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage("location must be less than 200 characters"),
  body("attendees")
    .optional()
    .isArray()
    .withMessage("attendees must be an array of user IDs"),
  body("attendees.*")
    .optional()
    .isMongoId()
    .withMessage("Each attendee must be a valid user ID"),
];

const rescheduleCalendarEventValidator = () => [
  body("startDate")
    .notEmpty()
    .withMessage("startDate is required")
    .isISO8601()
    .withMessage("startDate must be a valid ISO 8601 date"),
  body("endDate")
    .optional({ nullable: true })
    .custom(
      (value) => value === null || value === "" || !Number.isNaN(Date.parse(value)),
    )
    .withMessage("endDate must be a valid ISO 8601 date or null"),
  body("allDay")
    .optional()
    .isBoolean()
    .withMessage("allDay must be a boolean")
    .toBoolean(),
];

const scheduleTaskValidator = () => [
  body("startDate")
    .optional({ nullable: true })
    .custom(
      (value) => value === null || value === "" || !Number.isNaN(Date.parse(value)),
    )
    .withMessage("startDate must be a valid ISO 8601 date or null"),
  body("dueDate")
    .optional({ nullable: true })
    .custom(
      (value) => value === null || value === "" || !Number.isNaN(Date.parse(value)),
    )
    .withMessage("dueDate must be a valid ISO 8601 date or null"),
];

const createCalendarReminderValidator = () => [
  body("projectId")
    .notEmpty()
    .withMessage("projectId is required")
    .isMongoId()
    .withMessage("Invalid projectId"),
  body("targetType")
    .notEmpty()
    .withMessage("targetType is required")
    .isIn(AvailableCalendarReminderTargets)
    .withMessage(
      `targetType must be one of the following: ${AvailableCalendarReminderTargets.join(", ")}`,
    ),
  body("taskId")
    .optional({ nullable: true })
    .isMongoId()
    .withMessage("Invalid taskId"),
  body("eventId")
    .optional({ nullable: true })
    .isMongoId()
    .withMessage("Invalid eventId"),
  body("remindAt")
    .notEmpty()
    .withMessage("remindAt is required")
    .isISO8601()
    .withMessage("remindAt must be a valid ISO 8601 date"),
  body("note")
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage("note must be less than 300 characters"),
];

const updateCalendarReminderValidator = () => [
  body("remindAt")
    .optional()
    .isISO8601()
    .withMessage("remindAt must be a valid ISO 8601 date"),
  body("note")
    .optional()
    .trim()
    .isLength({ max: 300 })
    .withMessage("note must be less than 300 characters"),
  body("isDismissed")
    .optional()
    .isBoolean()
    .withMessage("isDismissed must be a boolean")
    .toBoolean(),
];

export {
  userRegisterValidator,
  userLoginValidator,
  userChangeCurrentPasswordValidator,
  userForgotPasswordValidator,
  userResetPasswordValidator,
  createProjectValidator,
  addMemberToProjectValidator,
  createTaskValidator,
  updateTaskValidator,
  createSubTaskValidator,
  updateSubTaskValidator,
  createNoteValidator,
  contactValidator,
  calendarQueryValidator,
  createCalendarEventValidator,
  updateCalendarEventValidator,
  rescheduleCalendarEventValidator,
  scheduleTaskValidator,
  createCalendarReminderValidator,
  updateCalendarReminderValidator,
};
