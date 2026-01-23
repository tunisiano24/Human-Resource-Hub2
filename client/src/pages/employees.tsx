import { useState } from "react";
import { useEmployees, useCreateEmployee, useUpdateEmployee, useDeleteEmployee } from "@/hooks/use-employees";
import { useDepartments } from "@/hooks/use-departments";
import { Layout } from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Search, Pencil, Trash2, Mail, Phone } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertEmployeeSchema, type InsertEmployee } from "@shared/schema";
import { z } from "zod";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export default function Employees() {
  const [search, setSearch] = useState("");
  const { data: employees, isLoading } = useEmployees({ search });
  const { data: departments } = useDepartments();
  const deleteEmployee = useDeleteEmployee();
  const { toast } = useToast();

  const filteredEmployees = employees?.filter(e => 
    e.firstName.toLowerCase().includes(search.toLowerCase()) || 
    e.lastName.toLowerCase().includes(search.toLowerCase()) ||
    e.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this employee?")) {
      try {
        await deleteEmployee.mutateAsync(id);
        toast({ title: "Success", description: "Employee deleted successfully" });
      } catch (error) {
        toast({ title: "Error", description: "Failed to delete employee", variant: "destructive" });
      }
    }
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-right flex-row-reverse">
        <div className="text-right">
          <h1 className="text-3xl font-bold font-display">الموظفون</h1>
          <p className="text-muted-foreground">إدارة أعضاء فريقك وأدوارهم.</p>
        </div>
        <EmployeeDialog />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-border/50 overflow-hidden text-right">
        <div className="p-4 border-b border-border/50 flex gap-4 bg-muted/20 flex-row-reverse">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="البحث عن الموظفين..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pr-9 bg-white text-right"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="p-12 flex justify-center"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
        ) : (
          <Table dir="rtl">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-right">المعرف</TableHead>
                <TableHead className="text-right">الاسم واللقب</TableHead>
                <TableHead className="text-right">القسم</TableHead>
                <TableHead className="text-right">المسمى الوظيفي</TableHead>
                <TableHead className="text-right">الصنف/الرتبة</TableHead>
                <TableHead className="text-right">الحالة</TableHead>
                <TableHead className="text-left">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEmployees?.map((employee) => (
                <TableRow key={employee.id} className="group hover:bg-muted/30 transition-colors">
                  <TableCell className="text-right font-mono text-xs">{employee.employeeNumber || '---'}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground">{employee.firstName} {employee.lastName}</span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
                        {employee.email} <Mail className="w-3 h-3" />
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant="outline" className="font-normal">
                      {departments?.find(d => d.id === employee.departmentId)?.name || 'غير محدد'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">{employee.jobTitle}</TableCell>
                  <TableCell className="text-right text-xs">
                    {employee.category || '---'} / {employee.rank || '---'}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant={employee.isActive ? "default" : "secondary"} className={employee.isActive ? "bg-emerald-500 hover:bg-emerald-600" : ""}>
                      {employee.status === 'active' ? "نشط" : employee.status || (employee.isActive ? "نشط" : "غير نشط")}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-left">
                    <div className="flex justify-start gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <EmployeeDialog employee={employee} />
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8 text-destructive hover:bg-destructive/10"
                        onClick={() => handleDelete(employee.id)}
                        disabled={deleteEmployee.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredEmployees?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    لم يتم العثور على موظفين يطابقون بحثك.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </div>
    </Layout>
  );
}

function EmployeeDialog({ employee }: { employee?: any }) {
  const [open, setOpen] = useState(false);
  const { data: departments } = useDepartments();
  const createEmployee = useCreateEmployee();
  const updateEmployee = useUpdateEmployee();
  const { toast } = useToast();

  // Extend schema for form handling (string -> date coercion)
  const formSchema = insertEmployeeSchema.extend({
    departmentId: z.coerce.number().optional(),
    startDate: z.preprocess((arg) => (typeof arg === "string" ? new Date(arg) : arg), z.date()),
    birthDate: z.preprocess((arg) => (arg && typeof arg === "string" ? new Date(arg) : arg), z.date().optional().nullable()),
    confirmationDate: z.preprocess((arg) => (arg && typeof arg === "string" ? new Date(arg) : arg), z.date().optional().nullable()),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: employee ? {
      ...employee,
      startDate: new Date(employee.startDate).toISOString().split('T')[0],
      birthDate: employee.birthDate ? new Date(employee.birthDate).toISOString().split('T')[0] : "",
      confirmationDate: employee.confirmationDate ? new Date(employee.confirmationDate).toISOString().split('T')[0] : "",
    } : {
      employeeNumber: "",
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      jobTitle: "",
      isActive: true,
      startDate: new Date(),
      gender: "male",
      category: "",
      rank: "",
      position: "",
      nationalId: "",
      status: "active",
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      if (employee) {
        await updateEmployee.mutateAsync({ id: employee.id, ...data });
        toast({ title: "تم بنجاح", description: "تم تحديث بيانات الموظف بنجاح" });
      } else {
        await createEmployee.mutateAsync(data);
        toast({ title: "تم بنجاح", description: "تم إضافة الموظف بنجاح" });
      }
      setOpen(false);
      form.reset();
    } catch (error) {
      toast({ title: "خطأ", description: "فشل في حفظ بيانات الموظف", variant: "destructive" });
    }
  };

  const isPending = createEmployee.isPending || updateEmployee.isPending;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {employee ? (
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Pencil className="w-4 h-4" />
          </Button>
        ) : (
          <Button className="shadow-lg shadow-primary/25">
            <Plus className="w-4 h-4 ml-2" />
            إضافة موظف
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[700px] text-right overflow-y-auto max-h-[90vh]" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right">{employee ? "تعديل بيانات الموظف" : "إضافة موظف جديد"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="employeeNumber">المعرف الوحيد</Label>
              <Input id="employeeNumber" {...form.register("employeeNumber")} className="text-right" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nationalId">رقم الهوية الوطنية</Label>
              <Input id="nationalId" {...form.register("nationalId")} className="text-right" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">الاسم الأول</Label>
              <Input id="firstName" {...form.register("firstName")} className="text-right" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">اسم العائلة (اللقب)</Label>
              <Input id="lastName" {...form.register("lastName")} className="text-right" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="gender">الجنس</Label>
              <Select onValueChange={(v) => form.setValue("gender", v)} defaultValue={form.getValues("gender") || undefined}>
                <SelectTrigger className="text-right"><SelectValue /></SelectTrigger>
                <SelectContent dir="rtl">
                  <SelectItem value="male">ذكر</SelectItem>
                  <SelectItem value="female">أنثى</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="birthDate">تاريخ الولادة</Label>
              <Input id="birthDate" type="date" {...form.register("birthDate")} className="text-right" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">الحالة</Label>
              <Select onValueChange={(v) => form.setValue("status", v)} defaultValue={form.getValues("status") || undefined}>
                <SelectTrigger className="text-right"><SelectValue /></SelectTrigger>
                <SelectContent dir="rtl">
                  <SelectItem value="active">نشط</SelectItem>
                  <SelectItem value="on_leave">في عطلة</SelectItem>
                  <SelectItem value="retired">متقاعد</SelectItem>
                  <SelectItem value="left">غادر</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">البريد الإلكتروني</Label>
              <Input id="email" type="email" {...form.register("email")} className="text-right" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">رقم الهاتف</Label>
              <Input id="phone" {...form.register("phone")} className="text-right" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t pt-4">
            <div className="space-y-2">
              <Label htmlFor="department">القسم</Label>
              <Select onValueChange={(val) => form.setValue("departmentId", parseInt(val))} defaultValue={employee?.departmentId?.toString()}>
                <SelectTrigger className="text-right"><SelectValue placeholder="اختر القسم" /></SelectTrigger>
                <SelectContent dir="rtl">
                  {departments?.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id.toString()}>{dept.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="jobTitle">المسمى الوظيفي</Label>
              <Input id="jobTitle" {...form.register("jobTitle")} className="text-right" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">الصنف</Label>
              <Input id="category" {...form.register("category")} className="text-right" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rank">الرتبة</Label>
              <Input id="rank" {...form.register("rank")} className="text-right" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="position">الخطة</Label>
              <Input id="position" {...form.register("position")} className="text-right" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 border-b pb-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">تاريخ الانتداب</Label>
              <Input id="startDate" type="date" {...form.register("startDate")} className="text-right" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmationDate">تاريخ الترسيم</Label>
              <Input id="confirmationDate" type="date" {...form.register("confirmationDate")} className="text-right" />
            </div>
            <div className="flex items-center space-x-reverse space-x-2 pt-8">
              <Switch id="isActive" checked={form.watch("isActive")} onCheckedChange={(checked) => form.setValue("isActive", checked)} />
              <Label htmlFor="isActive">نشط</Label>
            </div>
          </div>

          <div className="flex justify-start pt-2">
            <Button type="submit" disabled={isPending}>
              {isPending ? <Loader2 className="animate-spin ml-2 h-4 w-4" /> : null}
              {employee ? "حفظ التغييرات" : "إنشاء موظف"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
