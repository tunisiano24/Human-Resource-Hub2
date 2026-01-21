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
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  jobTitle: text("job_title").notNull(),
  departmentId: integer("department_id"),
  startDate: timestamp("start_date").notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  role: text("role").default("employee").notNull(), // admin, manager, employee
  // Optional link to system user for login capability
  userId: text("user_id"), 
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
}));

export const leavesRelations = relations(leaves, ({ one }) => ({
  employee: one(employees, {
    fields: [leaves.employeeId],
    references: [employees.id],
  }),
}));

// Schemas
export const insertDepartmentSchema = createInsertSchema(departments).omit({ id: true });
export const insertEmployeeSchema = createInsertSchema(employees, {
  startDate: z.coerce.date(),
}).omit({ id: true });
export const insertLeaveSchema = createInsertSchema(leaves, {
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
}).omit({ id: true });
export const insertSystemSettingsSchema = createInsertSchema(systemSettings).omit({ id: true });

// Types
export type Department = typeof departments.$inferSelect;
export type InsertDepartment = z.infer<typeof insertDepartmentSchema>;

export type Employee = typeof employees.$inferSelect;
export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;

export type Leave = typeof leaves.$inferSelect;
export type InsertLeave = z.infer<typeof insertLeaveSchema>;

export type SystemSettings = typeof systemSettings.$inferSelect;
export type InsertSystemSettings = z.infer<typeof insertSystemSettingsSchema>;
