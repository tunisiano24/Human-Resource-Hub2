import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth } from "./replit_integrations/auth";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { registerAuthRoutes } from "./replit_integrations/auth";
import { insertAttendanceSchema, insertPerformanceReviewSchema, insertAnnouncementSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth setup
  await setupAuth(app);
  registerAuthRoutes(app);

  // Departments
  app.get(api.departments.list.path, async (req, res) => {
    const departments = await storage.getDepartments();
    res.json(departments);
  });

  app.get(api.departments.get.path, async (req, res) => {
    const department = await storage.getDepartment(Number(req.params.id));
    if (!department) return res.status(404).json({ message: "Department not found" });
    res.json(department);
  });

  app.post(api.departments.create.path, async (req, res) => {
    try {
      const input = api.departments.create.input.parse(req.body);
      const department = await storage.createDepartment(input);
      
      try {
        await storage.createActivityLog({
          userId: (req as any).session?.user?.id || (req.user as any)?.id,
          action: "إنشاء قسم",
          entityType: "department",
          entityId: department.id.toString(),
          details: `تم إنشاء قسم جديد: ${department.name}`
        });
      } catch (logErr) {
        console.error("Failed to create activity log:", logErr);
      }

      res.status(201).json(department);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.departments.update.path, async (req, res) => {
    try {
      const input = api.departments.update.input.parse(req.body);
      const updated = await storage.updateDepartment(Number(req.params.id), input);
      if (!updated) return res.status(404).json({ message: "Department not found" });

      try {
        await storage.createActivityLog({
          userId: (req as any).session?.user?.id || (req.user as any)?.id,
          action: "تحديث قسم",
          entityType: "department",
          entityId: updated.id.toString(),
          details: `تم تحديث بيانات القسم: ${updated.name}`
        });
      } catch (logErr) {
        console.error("Failed to create activity log:", logErr);
      }

      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.departments.delete.path, async (req, res) => {
    const dept = await storage.getDepartment(Number(req.params.id));
    await storage.deleteDepartment(Number(req.params.id));

    try {
      await storage.createActivityLog({
        userId: (req as any).session?.user?.id || (req.user as any)?.id,
        action: "حذف قسم",
        entityType: "department",
        entityId: req.params.id,
        details: `تم حذف القسم: ${dept?.name}`
      });
    } catch (logErr) {
      console.error("Failed to create activity log:", logErr);
    }

    res.status(204).end();
  });

  // Employees
  app.get(api.employees.list.path, async (req, res) => {
    const params = api.employees.list.input?.parse(req.query);
    const employees = await storage.getEmployees(params);
    res.json(employees);
  });

  app.get(api.employees.get.path, async (req, res) => {
    const employee = await storage.getEmployee(Number(req.params.id));
    if (!employee) return res.status(404).json({ message: "Employee not found" });
    res.json(employee);
  });

  app.post(api.employees.create.path, async (req, res) => {
    try {
      const input = api.employees.create.input.parse(req.body);
      const employee = await storage.createEmployee(input);

      try {
        await storage.createActivityLog({
          userId: (req as any).session?.user?.id || (req.user as any)?.id,
          action: "إضافة موظف",
          entityType: "employee",
          entityId: employee.id.toString(),
          details: `تم إضافة موظف جديد: ${employee.firstName} ${employee.lastName}`
        });
      } catch (logErr) {
        console.error("Failed to create activity log:", logErr);
      }

      res.status(201).json(employee);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.employees.update.path, async (req, res) => {
    try {
      const input = api.employees.update.input.parse(req.body);
      const updated = await storage.updateEmployee(Number(req.params.id), input);
      if (!updated) return res.status(404).json({ message: "Employee not found" });

      try {
        await storage.createActivityLog({
          userId: (req as any).session?.user?.id || (req.user as any)?.id,
          action: "تحديث موظف",
          entityType: "employee",
          entityId: updated.id.toString(),
          details: `تم تحديث بيانات الموظف: ${updated.firstName} ${updated.lastName}`
        });
      } catch (logErr) {
        console.error("Failed to create activity log:", logErr);
      }

      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete(api.employees.delete.path, async (req, res) => {
    const emp = await storage.getEmployee(Number(req.params.id));
    await storage.deleteEmployee(Number(req.params.id));

    try {
      await storage.createActivityLog({
        userId: (req as any).session?.user?.id || (req.user as any)?.id,
        action: "حذف موظف",
        entityType: "employee",
        entityId: req.params.id,
        details: `تم حذف الموظف: ${emp?.firstName} ${emp?.lastName}`
      });
    } catch (logErr) {
      console.error("Failed to create activity log:", logErr);
    }

    res.status(204).end();
  });

  // Leaves
  app.get(api.leaves.list.path, async (req, res) => {
    const params = api.leaves.list.input?.parse(req.query);
    const leaves = await storage.getLeaves(params);
    res.json(leaves);
  });

  app.post(api.leaves.create.path, async (req, res) => {
    try {
      const input = api.leaves.create.input.parse(req.body);
      const leave = await storage.createLeave(input);

      try {
        await storage.createActivityLog({
          userId: (req as any).session?.user?.id || (req.user as any)?.id,
          action: "طلب إجازة",
          entityType: "leave",
          entityId: leave.id.toString(),
          details: `تم تقديم طلب إجازة جديد نوع: ${leave.type}`
        });
      } catch (logErr) {
        console.error("Failed to create activity log:", logErr);
      }

      res.status(201).json(leave);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.leaves.update.path, async (req, res) => {
    try {
      const input = api.leaves.update.input.parse(req.body);
      const updated = await storage.updateLeave(Number(req.params.id), input);
      if (!updated) return res.status(404).json({ message: "Leave not found" });

      try {
        await storage.createActivityLog({
          userId: (req as any).session?.user?.id || (req.user as any)?.id,
          action: "تحديث إجازة",
          entityType: "leave",
          entityId: updated.id.toString(),
          details: `تم تحديث حالة الإجازة إلى: ${updated.status}`
        });
      } catch (logErr) {
        console.error("Failed to create activity log:", logErr);
      }

      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.delete("/api/leaves/:id", async (req, res) => {
    try {
      const leave = await storage.getLeaves().then(ls => ls.find(l => l.id === Number(req.params.id)));
      if (!leave) return res.status(404).json({ message: "Leave not found" });

      await storage.deleteLeave(Number(req.params.id));

      try {
        const emp = await storage.getEmployee(leave.employeeId);
        await storage.createActivityLog({
          userId: (req as any).session?.user?.id || (req.user as any)?.id,
          action: "حذف طلب إجازة",
          entityType: "leave",
          entityId: req.params.id,
          details: `تم حذف طلب إجازة للموظف: ${emp?.firstName} ${emp?.lastName}`
        });
      } catch (logErr) {
        console.error("Failed to create activity log:", logErr);
      }

      res.status(204).end();
    } catch (err) {
      console.error("Error deleting leave:", err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Attendance
  app.get("/api/attendance", async (req, res) => {
    const params = z.object({
      employeeId: z.coerce.number().optional(),
      startDate: z.coerce.date().optional(),
      endDate: z.coerce.date().optional(),
    }).parse(req.query);
    const records = await storage.getAttendance(params);
    res.json(records);
  });

  app.get("/api/attendance/today", async (req, res) => {
    const employeeId = Number(req.query.employeeId);
    if (!employeeId) return res.status(400).json({ message: "Employee ID required" });
    const record = await storage.getEmployeeAttendanceToday(employeeId);
    res.json(record || null);
  });

  app.post("/api/attendance", async (req, res) => {
    try {
      const input = insertAttendanceSchema.parse(req.body);
      const record = await storage.createAttendance(input);

      try {
        const emp = await storage.getEmployee(record.employeeId);
        await storage.createActivityLog({
          userId: (req as any).session?.user?.id || (req.user as any)?.id,
          action: "تسجيل حضور",
          entityType: "attendance",
          entityId: record.id.toString(),
          details: `تم تسجيل حضور للموظف: ${emp?.firstName} ${emp?.lastName}`
        });
      } catch (logErr) {
        console.error("Failed to create activity log:", logErr);
      }

      res.status(201).json(record);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.put("/api/attendance/:id", async (req, res) => {
    try {
      const input = insertAttendanceSchema.partial().parse(req.body);
      const updated = await storage.updateAttendance(Number(req.params.id), input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Performance Reviews
  app.get("/api/performance", async (req, res) => {
    const params = z.object({
      employeeId: z.coerce.number().optional(),
      reviewerId: z.coerce.number().optional(),
    }).parse(req.query);
    const reviews = await storage.getPerformanceReviews(params);
    res.json(reviews);
  });

  app.post("/api/performance", async (req, res) => {
    try {
      const input = insertPerformanceReviewSchema.parse(req.body);
      const review = await storage.createPerformanceReview(input);

      try {
        const emp = await storage.getEmployee(review.employeeId);
        await storage.createActivityLog({
          userId: (req as any).session?.user?.id || (req.user as any)?.id,
          action: "تقييم أداء",
          entityType: "performance",
          entityId: review.id.toString(),
          details: `تم إضافة تقييم أداء جديد للموظف: ${emp?.firstName} ${emp?.lastName}`
        });
      } catch (logErr) {
        console.error("Failed to create activity log:", logErr);
      }

      res.status(201).json(review);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.put("/api/performance/:id", async (req, res) => {
    try {
      const input = insertPerformanceReviewSchema.partial().parse(req.body);
      const updated = await storage.updatePerformanceReview(Number(req.params.id), input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Announcements
  app.get("/api/announcements", async (req, res) => {
    const activeOnly = req.query.activeOnly === 'true';
    const announcements = await storage.getAnnouncements({ activeOnly });
    res.json(announcements);
  });

  app.post("/api/announcements", async (req, res) => {
    try {
      const input = insertAnnouncementSchema.parse(req.body);
      const announcement = await storage.createAnnouncement(input);

      try {
        await storage.createActivityLog({
          userId: (req as any).session?.user?.id || (req.user as any)?.id,
          action: "نشر إعلان",
          entityType: "announcement",
          entityId: announcement.id.toString(),
          details: `تم نشر إعلان جديد: ${announcement.title}`
        });
      } catch (logErr) {
        console.error("Failed to create activity log:", logErr);
      }

      res.status(201).json(announcement);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.put("/api/announcements/:id", async (req, res) => {
    try {
      const input = insertAnnouncementSchema.partial().parse(req.body);
      const updated = await storage.updateAnnouncement(Number(req.params.id), input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete("/api/announcements/:id", async (req, res) => {
    const ann = await storage.getAnnouncements({ activeOnly: false }).then(anns => anns.find(a => a.id === Number(req.params.id)));
    await storage.deleteAnnouncement(Number(req.params.id));

    try {
      await storage.createActivityLog({
        userId: (req as any).session?.user?.id || (req.user as any)?.id,
        action: "حذف إعلان",
        entityType: "announcement",
        entityId: req.params.id,
        details: `تم حذف الإعلان: ${ann?.title}`
      });
    } catch (logErr) {
      console.error("Failed to create activity log:", logErr);
    }

    res.status(204).end();
  });

  // Users Management
  app.get("/api/users", async (req, res) => {
    const users = await storage.getUsers();
    res.json(users);
  });

  app.post("/api/users", async (req, res) => {
    try {
      const { firstName, lastName, email, role, password } = req.body;
      if (!firstName || !email) {
        return res.status(400).json({ message: "الاسم والبريد الإلكتروني مطلوبان" });
      }
      const bcrypt = await import("bcrypt");
      const passwordHash = password ? await bcrypt.hash(password, 10) : null;
      const newUser = await storage.createUser({
        firstName,
        lastName,
        email,
        role: role || "employee",
        ...(passwordHash ? { passwordHash } : {}),
      });
      try {
        await storage.createActivityLog({
          userId: (req as any).session?.user?.id || (req.user as any)?.id,
          action: "إضافة مستخدم",
          entityType: "user",
          entityId: newUser.id,
          details: `تم إضافة مستخدم جديد: ${newUser.firstName} ${newUser.lastName}`
        });
      } catch (logErr) {
        console.error("Failed to create activity log:", logErr);
      }
      res.status(201).json(newUser);
    } catch (err: any) {
      console.error("User creation error:", err);
      res.status(400).json({ message: err.message || "فشل في إضافة المستخدم" });
    }
  });

  app.patch("/api/users/:id", async (req, res) => {
    const { password, ...rest } = req.body;
    let updateData: any = { ...rest };
    if (password && password.trim() !== "") {
      const bcrypt = await import("bcrypt");
      updateData.passwordHash = await bcrypt.hash(password, 10);
    }
    const updated = await storage.updateUser(req.params.id, updateData);
    
    try {
      await storage.createActivityLog({
        userId: (req as any).session?.user?.id || (req.user as any)?.id,
        action: "تحديث مستخدم",
        entityType: "user",
        entityId: updated.id,
        details: `تم تحديث بيانات المستخدم: ${updated.firstName} ${updated.lastName}`
      });
    } catch (logErr) {
      console.error("Failed to create activity log:", logErr);
    }

    res.json(updated);
  });

  app.delete("/api/users/:id", async (req, res) => {
    const userToDelete = await storage.getUsers().then(users => users.find(u => u.id === req.params.id));
    await storage.deleteUser(req.params.id);

    try {
      await storage.createActivityLog({
        userId: (req as any).session?.user?.id || (req.user as any)?.id,
        action: "حذف مستخدم",
        entityType: "user",
        entityId: req.params.id,
        details: `تم حذف المستخدم: ${userToDelete?.firstName} ${userToDelete?.lastName}`
      });
    } catch (logErr) {
      console.error("Failed to create activity log:", logErr);
    }

    res.status(204).end();
  });

  // Shifts
  app.get("/api/shifts", async (req, res) => {
    const shifts = await storage.getShifts();
    res.json(shifts);
  });

  app.post("/api/shifts", async (req, res) => {
    try {
      const { insertShiftSchema } = await import("@shared/schema");
      const input = insertShiftSchema.parse(req.body);
      const shift = await storage.createShift(input);
      res.status(201).json(shift);
    } catch (err) {
      console.error("Shift creation error:", err);
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      res.status(400).json({ message: "Failed to create shift", error: (err as any).message });
    }
  });

  app.delete("/api/shifts/:id", async (req, res) => {
    try {
      const shiftId = Number(req.params.id);
      await storage.deleteShift(shiftId);
      res.status(204).end();
    } catch (err) {
      console.error("Shift deletion error:", err);
      res.status(400).json({ message: "Failed to delete shift", error: (err as any).message });
    }
  });

  // Schedules
  app.get("/api/schedules", async (req, res) => {
    const params = z.object({
      employeeId: z.coerce.number().optional(),
      departmentId: z.coerce.number().optional(),
    }).parse(req.query);
    const schedules = await storage.getSchedules(params);
    res.json(schedules);
  });

  app.post("/api/schedules", async (req, res) => {
    try {
      const { insertScheduleSchema } = await import("@shared/schema");
      const input = insertScheduleSchema.parse(req.body);
      const schedule = await storage.createSchedule(input);
      res.status(201).json(schedule);
    } catch (err) {
      res.status(400).json({ message: "Failed to create schedule" });
    }
  });

  app.delete("/api/schedules/:id", async (req, res) => {
    await storage.deleteSchedule(Number(req.params.id));
    res.status(204).end();
  });

  // Shift Swap Requests
  app.get("/api/shift-swaps", async (req, res) => {
    const swaps = await storage.getShiftSwapRequests();
    res.json(swaps);
  });

  app.post("/api/shift-swaps", async (req, res) => {
    try {
      const { insertShiftSwapRequestSchema } = await import("@shared/schema");
      const input = insertShiftSwapRequestSchema.parse(req.body);
      const swap = await storage.createShiftSwapRequest(input);
      res.status(201).json(swap);
    } catch (err) {
      res.status(400).json({ message: "Failed to create swap request" });
    }
  });

  app.put("/api/shift-swaps/:id", async (req, res) => {
    try {
      const swap = await storage.updateShiftSwapRequest(Number(req.params.id), req.body);
      res.json(swap);
    } catch (err) {
      res.status(400).json({ message: "Failed to update swap request" });
    }
  });

  // Activity Logs
  app.get("/api/activity-logs", async (req, res) => {
    const logs = await storage.getActivityLogs();
    res.json(logs);
  });

  return httpServer;
}
