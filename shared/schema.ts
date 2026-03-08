export * from "./models/auth";
import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";
import { users } from "./models/auth";

export const departments = pgTable("departments", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  managerId: integer("manager_id"),
});

export const employees = pgTable("employees", {
  id: serial("id").primaryKey(),
  employeeNumber: text("employee_number").unique(), // المعرف الوحيد
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  gender: text("gender"), // الجنس
  departmentId: integer("department_id"),
  category: text("category"), // الصنف
  rank: text("rank"), // الرتبة
  position: text("position"), // الخطة
  birthDate: timestamp("birth_date"), // تاريخ الولادة
  startDate: timestamp("start_date").notNull(), // تاريخ الانتداب
  confirmationDate: timestamp("confirmation_date"), // تاريخ الترسيم
  nationalId: text("national_id"), // رقم ب.ت.و
  status: text("status").default("مباشر").notNull(), // الحالة: مباشر / غير مباشر
  isActive: boolean("is_active").default(true).notNull(),
  role: text("role").default("employee").notNull(), // admin, manager, employee
  userId: text("user_id"),
  email: text("email").notNull(), // Keeping for system/auth
  phone: text("phone"), // Optional metadata
  jobTitle: text("job_title").default("موظف").notNull(),
});

export const leaves = pgTable("leaves", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  type: text("type").notNull(), // sick, vacation, personal, other
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  reason: text("reason").notNull(),
  status: text("status").default("pending").notNull(), // pending, approved, rejected
  managerComment: text("manager_comment"),
});

export const systemSettings = pgTable("system_settings", {
  id: serial("id").primaryKey(),
  orgName: text("org_name").default("NexHR").notNull(),
  adminEmail: text("admin_email").default("admin@nexhr.com").notNull(),
  maintenanceMode: boolean("maintenance_mode").default(false).notNull(),
  darkModeAuto: boolean("dark_mode_auto").default(false).notNull(),
  twoFactorEnforced: boolean("two_factor_enforced").default(false).notNull(),
  activityLogging: boolean("activity_logging").default(true).notNull(),
});

export const attendance = pgTable("attendance", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  date: timestamp("date").defaultNow().notNull(),
  checkIn: timestamp("check_in").defaultNow(),
  checkOut: timestamp("check_out"),
  status: text("status").default("present").notNull(), // present, late, absent, on_leave
  location: text("location"), // Optional: office, remote
});

// Relations
export const departmentsRelations = relations(departments, ({ one, many }) => ({
  manager: one(employees, {
    fields: [departments.managerId],
    references: [employees.id],
  }),
  employees: many(employees),
}));

export const employeesRelations = relations(employees, ({ one, many }) => ({
  department: one(departments, {
    fields: [employees.departmentId],
    references: [departments.id],
  }),
  user: one(users, {
    fields: [employees.userId],
    references: [users.id],
  }),
  leaves: many(leaves),
  attendance: many(attendance),
}));

export const leavesRelations = relations(leaves, ({ one }) => ({
  employee: one(employees, {
    fields: [leaves.employeeId],
    references: [employees.id],
  }),
}));

export const attendanceRelations = relations(attendance, ({ one }) => ({
  employee: one(employees, {
    fields: [attendance.employeeId],
    references: [employees.id],
  }),
}));

export const performanceReviews = pgTable("performance_reviews", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  reviewerId: integer("reviewer_id").notNull(),
  reviewDate: timestamp("review_date").defaultNow().notNull(),
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  rating: integer("rating").notNull(), // 1-5
  feedback: text("feedback").notNull(),
  goals: text("goals"),
  status: text("status").default("draft").notNull(), // draft, submitted, discussed
});

export const performanceReviewsRelations = relations(performanceReviews, ({ one }) => ({
  employee: one(employees, {
    fields: [performanceReviews.employeeId],
    references: [employees.id],
    relationName: "performance_employee",
  }),
  reviewer: one(employees, {
    fields: [performanceReviews.reviewerId],
    references: [employees.id],
    relationName: "performance_reviewer",
  }),
}));

export const announcements = pgTable("announcements", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  authorId: integer("author_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  priority: text("priority").default("normal").notNull(), // normal, high, urgent
  isActive: boolean("is_active").default(true).notNull(),
  targetType: text("target_type").default("all").notNull(), // all, department
  targetId: integer("target_id"), // department_id if targetType is department
});

export const announcementsRelations = relations(announcements, ({ one }) => ({
  author: one(employees, {
    fields: [announcements.authorId],
    references: [employees.id],
  }),
}));

export const shifts = pgTable("shifts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // صباح، مساء، ليل
  startTime: text("start_time").notNull(), // HH:mm
  endTime: text("end_time").notNull(), // HH:mm
  description: text("description"),
  isActive: boolean("is_active").default(true).notNull(),
});

export const schedules = pgTable("schedules", {
  id: serial("id").primaryKey(),
  employeeId: integer("employee_id").notNull(),
  departmentId: integer("department_id"),
  shiftId: integer("shift_id").notNull(),
  date: timestamp("date").notNull(), // التاريخ
  status: text("status").default("scheduled").notNull(), // scheduled, completed, cancelled
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const shiftSwapRequests = pgTable("shift_swap_requests", {
  id: serial("id").primaryKey(),
  requesterId: integer("requester_id").notNull(), // الموظف طالب التبديل
  recipientId: integer("recipient_id").notNull(), // الموظف المطلوب
  requestedDate: timestamp("requested_date").notNull(), // الورديّة المطلوب تبديلها
  swapDate: timestamp("swap_date").notNull(), // الورديّة المراد التبديل معها
  status: text("status").default("pending").notNull(), // pending, approved, rejected
  reason: text("reason"),
  respondedAt: timestamp("responded_at"),
  respondedBy: integer("responded_by"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const activityLogs = pgTable("activity_logs", {
  id: serial("id").primaryKey(),
  userId: text("user_id"),
  action: text("action").notNull(),
  entityType: text("entity_type"),
  entityId: text("entity_id"),
  details: text("details"),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
  user: one(users, {
    fields: [activityLogs.userId],
    references: [users.id],
  }),
}));

export type ActivityLog = typeof activityLogs.$inferSelect;
export const insertActivityLogSchema = createInsertSchema(activityLogs).omit({ id: true, timestamp: true });
export type InsertActivityLog = z.infer<typeof insertActivityLogSchema>;

// Schemas
export const insertAnnouncementSchema = createInsertSchema(announcements).omit({ id: true, createdAt: true });

// Types
export type Announcement = typeof announcements.$inferSelect;
export type InsertAnnouncement = z.infer<typeof insertAnnouncementSchema>;
export const insertPerformanceReviewSchema = createInsertSchema(performanceReviews, {
  reviewDate: z.coerce.date(),
  periodStart: z.coerce.date(),
  periodEnd: z.coerce.date(),
}).omit({ id: true });

// Types
export type PerformanceReview = typeof performanceReviews.$inferSelect;
export type InsertPerformanceReview = z.infer<typeof insertPerformanceReviewSchema>;
export const insertDepartmentSchema = createInsertSchema(departments).omit({ id: true });
export const insertEmployeeSchema = createInsertSchema(employees, {
  startDate: z.coerce.date(),
  birthDate: z.coerce.date().optional().nullable(),
  confirmationDate: z.coerce.date().optional().nullable(),
}).omit({ id: true });
export const insertLeaveSchema = createInsertSchema(leaves, {
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
}).omit({ id: true });
export const insertSystemSettingsSchema = createInsertSchema(systemSettings).omit({ id: true });
export const insertAttendanceSchema = createInsertSchema(attendance, {
  date: z.coerce.date(),
  checkIn: z.coerce.date().optional(),
  checkOut: z.coerce.date().optional(),
}).omit({ id: true });

// Types
export type Department = typeof departments.$inferSelect;
export type InsertDepartment = z.infer<typeof insertDepartmentSchema>;

export type Employee = typeof employees.$inferSelect;
export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;

export type Leave = typeof leaves.$inferSelect;
export type InsertLeave = z.infer<typeof insertLeaveSchema>;

export type SystemSettings = typeof systemSettings.$inferSelect;
export type InsertSystemSettings = z.infer<typeof insertSystemSettingsSchema>;

export type Attendance = typeof attendance.$inferSelect;
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;

export type Shift = typeof shifts.$inferSelect;
export const insertShiftSchema = createInsertSchema(shifts).omit({ id: true });
export type InsertShift = z.infer<typeof insertShiftSchema>;

export type Schedule = typeof schedules.$inferSelect;
export const insertScheduleSchema = createInsertSchema(schedules, {
  date: z.coerce.date(),
  createdAt: z.coerce.date().optional(),
}).omit({ id: true, createdAt: true });
export type InsertSchedule = z.infer<typeof insertScheduleSchema>;

export type ShiftSwapRequest = typeof shiftSwapRequests.$inferSelect;
export const insertShiftSwapRequestSchema = createInsertSchema(shiftSwapRequests, {
  requestedDate: z.coerce.date(),
  swapDate: z.coerce.date(),
  respondedAt: z.coerce.date().optional(),
  createdAt: z.coerce.date().optional(),
}).omit({ id: true, respondedAt: true, createdAt: true });
export type InsertShiftSwapRequest = z.infer<typeof insertShiftSwapRequestSchema>;
