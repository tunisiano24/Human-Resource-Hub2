import {
  users,
  departments,
  employees,
  leaves,
  attendance,
  performanceReviews,
  announcements,
  activityLogs,
  shifts,
  schedules,
  shiftSwapRequests,
  type User,
  type Department,
  type InsertDepartment,
  type Employee,
  type InsertEmployee,
  type Leave,
  type InsertLeave,
  type Attendance,
  type InsertAttendance,
  type PerformanceReview,
  type InsertPerformanceReview,
  type Announcement,
  type InsertAnnouncement,
  type ActivityLog,
  type InsertActivityLog,
  type Shift,
  type InsertShift,
  type Schedule,
  type InsertSchedule,
  type ShiftSwapRequest,
  type InsertShiftSwapRequest,
} from "@shared/schema";
import { db } from "./db";
import { eq, like, or, and, gte, lte, desc } from "drizzle-orm";

export interface IStorage {
  // Departments
  getDepartments(): Promise<Department[]>;
  getDepartment(id: number): Promise<Department | undefined>;
  createDepartment(department: InsertDepartment): Promise<Department>;
  updateDepartment(id: number, department: Partial<InsertDepartment>): Promise<Department>;
  deleteDepartment(id: number): Promise<void>;

  // Employees
  getEmployees(params?: { departmentId?: number; search?: string }): Promise<Employee[]>;
  getEmployee(id: number): Promise<Employee | undefined>;
  createEmployee(employee: InsertEmployee): Promise<Employee>;
  updateEmployee(id: number, employee: Partial<InsertEmployee>): Promise<Employee>;
  deleteEmployee(id: number): Promise<void>;

  // Leaves
  getLeaves(params?: { employeeId?: number; status?: string }): Promise<Leave[]>;
  createLeave(leave: InsertLeave): Promise<Leave>;
  updateLeave(id: number, leave: Partial<InsertLeave>): Promise<Leave>;
  deleteLeave(id: number): Promise<void>;

  // Attendance
  getAttendance(params?: { employeeId?: number; startDate?: Date; endDate?: Date }): Promise<Attendance[]>;
  createAttendance(attendance: InsertAttendance): Promise<Attendance>;
  updateAttendance(id: number, attendance: Partial<InsertAttendance>): Promise<Attendance>;
  getEmployeeAttendanceToday(employeeId: number): Promise<Attendance | undefined>;

  // Performance Reviews
  getPerformanceReviews(params?: { employeeId?: number; reviewerId?: number }): Promise<PerformanceReview[]>;
  createPerformanceReview(review: InsertPerformanceReview): Promise<PerformanceReview>;
  updatePerformanceReview(id: number, review: Partial<InsertPerformanceReview>): Promise<PerformanceReview>;

  // Announcements
  getAnnouncements(params?: { activeOnly?: boolean }): Promise<Announcement[]>;
  createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement>;
  updateAnnouncement(id: number, announcement: Partial<InsertAnnouncement>): Promise<Announcement>;
  deleteAnnouncement(id: number): Promise<void>;

  // Users
  getUsers(): Promise<User[]>;
  createUser(user: Partial<User>): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;
  deleteUser(id: string): Promise<void>;

  // Activity Logs
  getActivityLogs(): Promise<(ActivityLog & { user?: User })[]>;
  createActivityLog(log: InsertActivityLog): Promise<ActivityLog>;

  // Shifts
  getShifts(): Promise<Shift[]>;
  createShift(shift: InsertShift): Promise<Shift>;
  updateShift(id: number, shift: Partial<InsertShift>): Promise<Shift>;

  // Schedules
  getSchedules(params?: { employeeId?: number; departmentId?: number; startDate?: Date; endDate?: Date }): Promise<(Schedule & { employee?: Employee; shift?: Shift })[]>;
  createSchedule(schedule: InsertSchedule): Promise<Schedule>;
  updateSchedule(id: number, schedule: Partial<InsertSchedule>): Promise<Schedule>;
  deleteSchedule(id: number): Promise<void>;

  // Shift Swap Requests
  getShiftSwapRequests(params?: { requesterId?: number; recipientId?: number; status?: string }): Promise<ShiftSwapRequest[]>;
  createShiftSwapRequest(request: InsertShiftSwapRequest): Promise<ShiftSwapRequest>;
  updateShiftSwapRequest(id: number, request: Partial<ShiftSwapRequest>): Promise<ShiftSwapRequest>;
}

export class DatabaseStorage implements IStorage {
  // Departments
  async getDepartments(): Promise<Department[]> {
    return await db.select().from(departments);
  }

  async getDepartment(id: number): Promise<Department | undefined> {
    const [department] = await db.select().from(departments).where(eq(departments.id, id));
    return department;
  }

  async createDepartment(insertDepartment: InsertDepartment): Promise<Department> {
    const [department] = await db.insert(departments).values(insertDepartment).returning();
    return department;
  }

  async updateDepartment(id: number, updates: Partial<InsertDepartment>): Promise<Department> {
    const [updated] = await db
      .update(departments)
      .set(updates)
      .where(eq(departments.id, id))
      .returning();
    return updated;
  }

  async deleteDepartment(id: number): Promise<void> {
    await db.delete(departments).where(eq(departments.id, id));
  }

  // Employees
  async getEmployees(params?: { departmentId?: number; search?: string }): Promise<Employee[]> {
    let query = db.select().from(employees);
    
    if (params?.departmentId) {
      query = query.where(eq(employees.departmentId, params.departmentId)) as any;
    }

    if (params?.search) {
      const searchPattern = `%${params.search}%`;
      query = query.where(
        or(
          like(employees.firstName, searchPattern),
          like(employees.lastName, searchPattern),
          like(employees.email, searchPattern),
          like(employees.jobTitle, searchPattern)
        )
      ) as any;
    }

    return await query;
  }

  async getEmployee(id: number): Promise<Employee | undefined> {
    const [employee] = await db.select().from(employees).where(eq(employees.id, id));
    return employee;
  }

  async createEmployee(insertEmployee: InsertEmployee): Promise<Employee> {
    const [employee] = await db.insert(employees).values(insertEmployee).returning();
    return employee;
  }

  async updateEmployee(id: number, updates: Partial<InsertEmployee>): Promise<Employee> {
    const [updated] = await db
      .update(employees)
      .set(updates)
      .where(eq(employees.id, id))
      .returning();
    return updated;
  }

  async deleteEmployee(id: number): Promise<void> {
    await db.delete(employees).where(eq(employees.id, id));
  }

  // Leaves
  async getLeaves(params?: { employeeId?: number; status?: string }): Promise<Leave[]> {
    let query = db.select().from(leaves);

    if (params?.employeeId) {
      query = query.where(eq(leaves.employeeId, params.employeeId)) as any;
    }

    if (params?.status) {
      query = query.where(eq(leaves.status, params.status)) as any;
    }

    return await query;
  }

  async createLeave(insertLeave: InsertLeave): Promise<Leave> {
    const [leave] = await db.insert(leaves).values(insertLeave).returning();
    return leave;
  }

  async updateLeave(id: number, updates: Partial<InsertLeave>): Promise<Leave> {
    const [updated] = await db
      .update(leaves)
      .set(updates)
      .where(eq(leaves.id, id))
      .returning();
    return updated;
  }

  async deleteLeave(id: number): Promise<void> {
    await db.delete(leaves).where(eq(leaves.id, id));
  }

  // Attendance
  async getAttendance(params?: { employeeId?: number; startDate?: Date; endDate?: Date }): Promise<Attendance[]> {
    let query = db.select().from(attendance);
    const conditions = [];

    if (params?.employeeId) {
      conditions.push(eq(attendance.employeeId, params.employeeId));
    }

    if (params?.startDate) {
      conditions.push(gte(attendance.date, params.startDate));
    }

    if (params?.endDate) {
      conditions.push(lte(attendance.date, params.endDate));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    return await query;
  }

  async createAttendance(insertAttendance: InsertAttendance): Promise<Attendance> {
    const [record] = await db.insert(attendance).values(insertAttendance).returning();
    return record;
  }

  async updateAttendance(id: number, updates: Partial<InsertAttendance>): Promise<Attendance> {
    const [updated] = await db
      .update(attendance)
      .set(updates)
      .where(eq(attendance.id, id))
      .returning();
    return updated;
  }

  async getEmployeeAttendanceToday(employeeId: number): Promise<Attendance | undefined> {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const [record] = await db
      .select()
      .from(attendance)
      .where(
        and(
          eq(attendance.employeeId, employeeId),
          gte(attendance.date, todayStart),
          lte(attendance.date, todayEnd)
        )
      );
    return record;
  }

  // Performance Reviews
  async getPerformanceReviews(params?: { employeeId?: number; reviewerId?: number }): Promise<PerformanceReview[]> {
    let query = db.select().from(performanceReviews);
    const conditions = [];

    if (params?.employeeId) {
      conditions.push(eq(performanceReviews.employeeId, params.employeeId));
    }
    if (params?.reviewerId) {
      conditions.push(eq(performanceReviews.reviewerId, params.reviewerId));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    return await query.orderBy(desc(performanceReviews.reviewDate));
  }

  async createPerformanceReview(insertReview: InsertPerformanceReview): Promise<PerformanceReview> {
    const [review] = await db.insert(performanceReviews).values(insertReview).returning();
    return review;
  }

  async updatePerformanceReview(id: number, review: Partial<InsertPerformanceReview>): Promise<PerformanceReview> {
    const [updated] = await db
      .update(performanceReviews)
      .set(review)
      .where(eq(performanceReviews.id, id))
      .returning();
    return updated;
  }

  // Announcements
  async getAnnouncements(params?: { activeOnly?: boolean }): Promise<Announcement[]> {
    let query = db.select().from(announcements);
    if (params?.activeOnly) {
      query = query.where(eq(announcements.isActive, true)) as any;
    }
    return await query.orderBy(desc(announcements.createdAt));
  }

  async createAnnouncement(insertAnnouncement: InsertAnnouncement): Promise<Announcement> {
    const [announcement] = await db.insert(announcements).values(insertAnnouncement).returning();
    return announcement;
  }

  async updateAnnouncement(id: number, updates: Partial<InsertAnnouncement>): Promise<Announcement> {
    const [updated] = await db
      .update(announcements)
      .set(updates)
      .where(eq(announcements.id, id))
      .returning();
    return updated;
  }

  async deleteAnnouncement(id: number): Promise<void> {
    await db.delete(announcements).where(eq(announcements.id, id));
  }

  // Users
  async getUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async createUser(user: Partial<User>): Promise<User> {
    const [created] = await db.insert(users).values(user as any).returning();
    return created;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const [updated] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return updated;
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  // Activity Logs
  async getActivityLogs(): Promise<(ActivityLog & { user?: User })[]> {
    const logs = await db.select().from(activityLogs).orderBy(desc(activityLogs.timestamp));
    const usersList = await db.select().from(users);
    
    return logs.map(log => ({
      ...log,
      user: usersList.find(u => u.id === log.userId)
    }));
  }

  async createActivityLog(log: InsertActivityLog): Promise<ActivityLog> {
    const [newLog] = await db.insert(activityLogs).values(log).returning();
    return newLog;
  }

  // Shifts
  async getShifts(): Promise<Shift[]> {
    return await db.select().from(shifts);
  }

  async createShift(insertShift: InsertShift): Promise<Shift> {
    const [shift] = await db.insert(shifts).values(insertShift).returning();
    return shift;
  }

  async updateShift(id: number, updates: Partial<InsertShift>): Promise<Shift> {
    const [updated] = await db
      .update(shifts)
      .set(updates)
      .where(eq(shifts.id, id))
      .returning();
    return updated;
  }

  async deleteShift(id: number): Promise<void> {
    await db.delete(shifts).where(eq(shifts.id, id));
  }

  // Schedules
  async getSchedules(params?: { employeeId?: number; departmentId?: number; startDate?: Date; endDate?: Date }): Promise<(Schedule & { employee?: Employee; shift?: Shift })[]> {
    let query = db.select().from(schedules);
    const conditions = [];

    if (params?.employeeId) {
      conditions.push(eq(schedules.employeeId, params.employeeId));
    }
    if (params?.departmentId) {
      conditions.push(eq(schedules.departmentId, params.departmentId));
    }
    if (params?.startDate) {
      conditions.push(gte(schedules.date, params.startDate));
    }
    if (params?.endDate) {
      conditions.push(lte(schedules.date, params.endDate));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions)) as any;
    }

    const result = await query;
    const emps = await db.select().from(employees);
    const shiftsList = await db.select().from(shifts);

    return result.map(s => ({
      ...s,
      employee: emps.find(e => e.id === s.employeeId),
      shift: shiftsList.find(sh => sh.id === s.shiftId)
    }));
  }

  async createSchedule(insertSchedule: InsertSchedule): Promise<Schedule> {
    const [schedule] = await db.insert(schedules).values(insertSchedule).returning();
    return schedule;
  }

  async updateSchedule(id: number, updates: Partial<InsertSchedule>): Promise<Schedule> {
    const [updated] = await db
      .update(schedules)
      .set(updates)
      .where(eq(schedules.id, id))
      .returning();
    return updated;
  }

  async deleteSchedule(id: number): Promise<void> {
    await db.delete(schedules).where(eq(schedules.id, id));
  }

  // Shift Swap Requests
  async getShiftSwapRequests(params?: { requesterId?: number; recipientId?: number; status?: string }): Promise<ShiftSwapRequest[]> {
    let query = db.select().from(shiftSwapRequests);
    const conditions = [];

    if (params?.requesterId) {
      conditions.push(eq(shiftSwapRequests.requesterId, params.requesterId));
    }
    if (params?.recipientId) {
      conditions.push(eq(shiftSwapRequests.recipientId, params.recipientId));
    }
    if (params?.status) {
      conditions.push(eq(shiftSwapRequests.status, params.status));
    }

    if (conditions.length > 0) {
      query = query.where(or(...conditions)) as any;
    }

    return await query.orderBy(desc(shiftSwapRequests.createdAt));
  }

  async createShiftSwapRequest(insertRequest: InsertShiftSwapRequest): Promise<ShiftSwapRequest> {
    const [request] = await db.insert(shiftSwapRequests).values(insertRequest).returning();
    return request;
  }

  async updateShiftSwapRequest(id: number, updates: Partial<ShiftSwapRequest>): Promise<ShiftSwapRequest> {
    const [updated] = await db
      .update(shiftSwapRequests)
      .set(updates)
      .where(eq(shiftSwapRequests.id, id))
      .returning();
    return updated;
  }
}

export const storage = new DatabaseStorage();
