import { useState } from "react";
import { useDepartments, useCreateDepartment, useUpdateDepartment, useDeleteDepartment } from "@/hooks/use-departments";
import { useEmployees } from "@/hooks/use-employees";
import { Layout } from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Loader2, Plus, Pencil, Trash2, Building2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertDepartmentSchema } from "@shared/schema";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

export default function Departments() {
  const { data: departments, isLoading } = useDepartments();
  const { data: employees } = useEmployees();
  const deleteDepartment = useDeleteDepartment();
  const { toast } = useToast();

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure? This action cannot be undone.")) {
      try {
        await deleteDepartment.mutateAsync(id);
        toast({ title: "Success", description: "Department deleted successfully" });
      } catch (error) {
        toast({ title: "Error", description: "Failed to delete department", variant: "destructive" });
      }
    }
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-right flex-row-reverse">
        <div className="text-right">
          <h1 className="text-3xl font-bold font-display">الأقسام</h1>
          <p className="text-muted-foreground">إدارة هيكل المؤسسة.</p>
        </div>
        <DepartmentDialog />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-border/50 overflow-hidden text-right">
        {isLoading ? (
          <div className="p-12 flex justify-center"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
        ) : (
          <Table dir="rtl">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-right">اسم القسم</TableHead>
                <TableHead className="text-right">المدير</TableHead>
                <TableHead className="text-right">الموظفون</TableHead>
                <TableHead className="text-left">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {departments?.map((dept) => {
                const manager = employees?.find(e => e.id === dept.managerId);
                const employeeCount = employees?.filter(e => e.departmentId === dept.id).length || 0;
                
                return (
                  <TableRow key={dept.id} className="group hover:bg-muted/30 transition-colors">
                    <TableCell className="text-right">
                      <div className="flex items-center gap-3 justify-end">
                        <span className="font-medium">{dept.name}</span>
                        <div className="p-2 bg-primary/10 rounded-lg text-primary">
                          <Building2 className="w-4 h-4" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {manager ? (
                        <div className="flex items-center gap-2 justify-end">
                          <span>{manager.firstName} {manager.lastName}</span>
                          <div className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-xs font-medium">
                            {manager.firstName[0]}{manager.lastName[0]}
                          </div>
                        </div>
                      ) : (
                        <span className="text-muted-foreground italic">لا يوجد مدير معين</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">{employeeCount} موظف</TableCell>
                    <TableCell className="text-left">
                      <div className="flex justify-start gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <DepartmentDialog department={dept} />
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-destructive hover:bg-destructive/10"
                          onClick={() => handleDelete(dept.id)}
                          disabled={deleteDepartment.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              {departments?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-12 text-muted-foreground">
                    لا توجد أقسام.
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

function DepartmentDialog({ department }: { department?: any }) {
  const [open, setOpen] = useState(false);
  const { data: employees } = useEmployees();
  const createDepartment = useCreateDepartment();
  const updateDepartment = useUpdateDepartment();
  const { toast } = useToast();

  const formSchema = insertDepartmentSchema.extend({
    managerId: z.coerce.number().optional(),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: department || {
      name: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      if (department) {
        await updateDepartment.mutateAsync({ id: department.id, ...data });
        toast({ title: "تم بنجاح", description: "تم تحديث القسم بنجاح" });
      } else {
        await createDepartment.mutateAsync(data);
        toast({ title: "تم بنجاح", description: "تم إنشاء القسم بنجاح" });
      }
      setOpen(false);
      form.reset();
    } catch (error) {
      toast({ title: "خطأ", description: "فشل في حفظ القسم", variant: "destructive" });
    }
  };

  const isPending = createDepartment.isPending || updateDepartment.isPending;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {department ? (
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Pencil className="w-4 h-4" />
          </Button>
        ) : (
          <Button className="shadow-lg shadow-primary/25">
            <Plus className="w-4 h-4 ml-2" />
            إضافة قسم
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] text-right" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right">{department ? "تعديل القسم" : "إضافة قسم جديد"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name">اسم القسم</Label>
            <Input id="name" {...form.register("name")} className="text-right" />
            {form.formState.errors.name && <p className="text-xs text-destructive">{form.formState.errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="manager">مدير القسم</Label>
            <Select 
              onValueChange={(val) => form.setValue("managerId", parseInt(val))}
              defaultValue={department?.managerId?.toString()}
            >
              <SelectTrigger className="text-right">
                <SelectValue placeholder="اختر المدير (اختياري)" />
              </SelectTrigger>
              <SelectContent dir="rtl">
                {employees?.map((emp) => (
                  <SelectItem key={emp.id} value={emp.id.toString()}>
                    {emp.firstName} {emp.lastName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-start pt-4">
            <Button type="submit" disabled={isPending}>
              {isPending ? <Loader2 className="animate-spin ml-2 h-4 w-4" /> : null}
              {department ? "حفظ التغييرات" : "إنشاء قسم"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
