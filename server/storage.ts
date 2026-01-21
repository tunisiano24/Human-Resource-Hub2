import {
  users,
  departments,
  employees,
  leaves,
  type User,
  type InsertUser,
  type Department,
  type InsertDepartment,
  type Employee,
  type InsertEmployee,
  type Leave,
  type InsertLeave,
} from "@shared/schema";
import { db } from "./db";
import { eq, like, or } from "drizzle-orm";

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
}

export const storage = new DatabaseStorage();
