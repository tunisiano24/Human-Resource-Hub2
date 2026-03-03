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
    await storage.deleteDepartment(Number(req.params.id));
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
    await storage.deleteEmployee(Number(req.params.id));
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
    await storage.deleteAnnouncement(Number(req.params.id));
    res.status(204).end();
  });

  // Users Management
  app.get("/api/users", async (req, res) => {
    const users = await storage.getUsers();
    res.json(users);
  });

  app.patch("/api/users/:id", async (req, res) => {
    const updated = await storage.updateUser(req.params.id, req.body);
    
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

  // Activity Logs
  app.get("/api/activity-logs", async (req, res) => {
    const logs = await storage.getActivityLogs();
    res.json(logs);
  });

  return httpServer;
}
