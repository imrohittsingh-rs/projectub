import { Router } from "express";
import {
  getGlobalCalendar,
  getProjectCalendar,
  getProjectEvents,
  createProjectEvent,
  getProjectEventById,
  updateProjectEvent,
  rescheduleProjectEvent,
  deleteProjectEvent,
  getCalendarTaskDetail,
  updateTaskSchedule,
  deleteTaskDeadline,
  getGlobalUpcomingDeadlines,
  getProjectUpcomingDeadlines,
  getReminders,
  createReminder,
  updateReminder,
  deleteReminder,
} from "../controllers/calendar.controllers.js";
import { validate } from "../middlewares/validator.middleware.js";
import {
  calendarQueryValidator,
  createCalendarEventValidator,
  updateCalendarEventValidator,
  rescheduleCalendarEventValidator,
  scheduleTaskValidator,
  createCalendarReminderValidator,
  updateCalendarReminderValidator,
} from "../validators/index.js";
import {
  verifyJWT,
  validateProjectPermission,
} from "../middlewares/auth.middleware.js";
import { AvailableUserRole, UserRoleEnum } from "../utils/constants.js";

const router = Router();

router.use(verifyJWT);

// Cross-project calendar feed & upcoming deadlines (strictly scoped to user's projects)
router.route("/").get(calendarQueryValidator(), validate, getGlobalCalendar);

router
  .route("/upcoming-deadlines")
  .get(calendarQueryValidator(), validate, getGlobalUpcomingDeadlines);

// User-managed calendar reminders & deadline notifications (all roles)
router
  .route("/reminders")
  .get(getReminders)
  .post(createCalendarReminderValidator(), validate, createReminder);

router
  .route("/reminders/:reminderId")
  .patch(updateCalendarReminderValidator(), validate, updateReminder)
  .delete(deleteReminder);

// Project-scoped calendar feed
router
  .route("/projects/:projectId")
  .get(
    validateProjectPermission(AvailableUserRole),
    calendarQueryValidator(),
    validate,
    getProjectCalendar,
  );

router
  .route("/projects/:projectId/upcoming-deadlines")
  .get(
    validateProjectPermission(AvailableUserRole),
    calendarQueryValidator(),
    validate,
    getProjectUpcomingDeadlines,
  );

// Project events CRUD & drag-and-drop rescheduling
router
  .route("/projects/:projectId/events")
  .get(validateProjectPermission(AvailableUserRole), getProjectEvents)
  .post(
    validateProjectPermission([UserRoleEnum.ADMIN, UserRoleEnum.PROJECT_ADMIN]),
    createCalendarEventValidator(),
    validate,
    createProjectEvent,
  );

router
  .route("/projects/:projectId/events/:eventId")
  .get(validateProjectPermission(AvailableUserRole), getProjectEventById)
  .put(
    validateProjectPermission([UserRoleEnum.ADMIN, UserRoleEnum.PROJECT_ADMIN]),
    updateCalendarEventValidator(),
    validate,
    updateProjectEvent,
  )
  .delete(
    validateProjectPermission([UserRoleEnum.ADMIN, UserRoleEnum.PROJECT_ADMIN]),
    deleteProjectEvent,
  );

router
  .route("/projects/:projectId/events/:eventId/reschedule")
  .patch(
    validateProjectPermission([UserRoleEnum.ADMIN, UserRoleEnum.PROJECT_ADMIN]),
    rescheduleCalendarEventValidator(),
    validate,
    rescheduleProjectEvent,
  );

// Calendar task details, scheduling (drag-and-drop / deadline create-update), deadline removal
router
  .route("/projects/:projectId/tasks/:taskId")
  .get(validateProjectPermission(AvailableUserRole), getCalendarTaskDetail);

router
  .route("/projects/:projectId/tasks/:taskId/schedule")
  .patch(
    validateProjectPermission([UserRoleEnum.ADMIN, UserRoleEnum.PROJECT_ADMIN]),
    scheduleTaskValidator(),
    validate,
    updateTaskSchedule,
  );

router
  .route("/projects/:projectId/tasks/:taskId/deadline")
  .delete(
    validateProjectPermission([UserRoleEnum.ADMIN, UserRoleEnum.PROJECT_ADMIN]),
    deleteTaskDeadline,
  );

export default router;
