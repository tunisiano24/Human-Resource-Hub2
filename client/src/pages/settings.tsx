import { Layout } from "@/components/layout/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Settings, Shield, Database, Bell, Globe, UserCheck, Lock, Pencil, Building2, Plus, Trash2, Loader2, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDepartments, useCreateDepartment, useUpdateDepartment, useDeleteDepartment } from "@/hooks/use-departments";
import { useEmployees, useUpdateEmployee } from "@/hooks/use-employees";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertDepartmentSchema } from "@shared/schema";
import { z } from "zod";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function SettingsPage() {
  const { toast } = useToast();
  const [permissionsOpen, setPermissionsOpen] = useState(false);
  const { data: departments, isLoading: deptsLoading } = useDepartments();
  const { data: employees } = useEmployees();
  const deleteDepartment = useDeleteDepartment();
  const updateEmployee = useUpdateEmployee();

  const handleMaintenance = (action: string) => {
    toast({
      title: "عملية صيانة",
      description: `تم بدء عملية: ${action}`,
    });
  };

  const handleDeleteDept = async (id: number) => {
    if (confirm("هل أنت متأكد؟ لا يمكن التراجع عن هذا الإجراء.")) {
      try {
        await deleteDepartment.mutateAsync(id);
        toast({ title: "تم بنجاح", description: "تم حذف القسم بنجاح" });
      } catch (error) {
        toast({ title: "خطأ", description: "فشل في حذف القسم", variant: "destructive" });
      }
    }
  };

  const handleUpdateRole = async (employeeId: number, newRole: string) => {
    try {
      await updateEmployee.mutateAsync({ id: employeeId, role: newRole });
      toast({ title: "تم بنجاح", description: "تم تحديث دور الموظف" });
    } catch (error) {
      toast({ title: "خطأ", description: "فشل في تحديث الدور", variant: "destructive" });
    }
  };

  return (
    <Layout>
      <div className="flex flex-col gap-1 text-right">
        <h1 className="text-3xl font-bold font-display tracking-tight text-foreground">الإعدادات والنظام</h1>
        <p className="text-muted-foreground">إدارة إعدادات المؤسسة، الأقسام، الأدوار، والصيانة.</p>
      </div>

      <Tabs defaultValue="general" dir="rtl" className="w-full">
        <TabsList className="grid w-full grid-cols-4 mb-8">
          <TabsTrigger value="general">عام</TabsTrigger>
          <TabsTrigger value="departments">الأقسام</TabsTrigger>
          <TabsTrigger value="roles">الأدوار</TabsTrigger>
          <TabsTrigger value="maintenance">الصيانة</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-right">
            <Card className="shadow-lg border-none bg-white/80 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  <Globe className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <CardTitle>إعدادات المؤسسة</CardTitle>
                  <CardDescription>المعلومات العامة واللغة</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>اسم المؤسسة</Label>
                  <Input defaultValue="NexHR" className="text-right" />
                </div>
                <div className="space-y-2">
                  <Label>البريد الإلكتروني للنظام</Label>
                  <Input defaultValue="admin@nexhr.com" type="email" className="text-right" />
                </div>
                <div className="flex items-center justify-between py-2">
                  <Label>تفعيل الوضع الداكن تلقائياً</Label>
                  <Switch />
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-lg border-none bg-white/80 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                <div className="p-2 bg-amber-500/10 rounded-lg text-amber-600">
                  <Shield className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <CardTitle>الأمان والوصول</CardTitle>
                  <CardDescription>إدارة الجلسات والأذونات</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between py-2">
                  <Label>فرض التحقق الثنائي</Label>
                  <Switch />
                </div>
                <div className="flex items-center justify-between py-2">
                  <Label>تسجيل نشاط المستخدمين</Label>
                  <Switch defaultChecked />
                </div>
                <Button variant="outline" className="w-full">تحديث سياسة الأمان</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="departments">
          <Card className="shadow-lg border-none bg-white/80 backdrop-blur-sm">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div className="flex items-center gap-4">
                <div className="p-2 bg-primary/10 rounded-lg text-primary">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle>إدارة الأقسام</CardTitle>
                  <CardDescription>إضافة وتعديل الأقسام والهيكل التنظيمي</CardDescription>
                </div>
              </div>
              <DepartmentDialog />
            </CardHeader>
            <CardContent>
              {deptsLoading ? (
                <div className="p-12 flex justify-center"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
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
                        <TableRow key={dept.id}>
                          <TableCell className="font-medium text-right">{dept.name}</TableCell>
                          <TableCell className="text-right">
                            {manager ? `${manager.firstName} ${manager.lastName}` : "غير معين"}
                          </TableCell>
                          <TableCell className="text-right">{employeeCount} موظف</TableCell>
                          <TableCell className="text-left">
                            <div className="flex gap-2">
                              <DepartmentDialog department={dept} />
                              <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDeleteDept(dept.id)}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roles">
          <div className="grid grid-cols-1 gap-6">
            <Card className="shadow-lg border-none bg-white/80 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center gap-4 space-y-0">
                <div className="p-2 bg-blue-500/10 rounded-lg text-blue-600">
                  <Lock className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <CardTitle>إدارة الأدوار والصلاحيات</CardTitle>
                  <CardDescription>تخصيص الأدوار للموظفين وتعديل الأذونات</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-8">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">الدور</TableHead>
                      <TableHead className="text-right">إدارة الموظفين</TableHead>
                      <TableHead className="text-right">الموافقة على الإجازات</TableHead>
                      <TabsTrigger value="maintenance" className="hidden" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell className="font-medium">مدير نظام</TableCell>
                      <TableCell><UserCheck className="w-4 h-4 text-emerald-500" /></TableCell>
                      <TableCell><UserCheck className="w-4 h-4 text-emerald-500" /></TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">مدير قسم</TableCell>
                      <TableCell className="text-muted-foreground">-</TableCell>
                      <TableCell><UserCheck className="w-4 h-4 text-emerald-500" /></TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell className="font-medium">موظف</TableCell>
                      <TableCell className="text-muted-foreground">-</TableCell>
                      <TableCell className="text-muted-foreground">-</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>

                <div className="space-y-4">
                  <h3 className="font-bold text-lg border-b pb-2">تعيين الأدوار للموظفين</h3>
                  <div className="max-h-[400px] overflow-y-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-right">الموظف</TableHead>
                          <TableHead className="text-right">الدور الحالي</TableHead>
                          <TableHead className="text-left">تغيير الدور</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {employees?.map((emp) => (
                          <TableRow key={emp.id}>
                            <TableCell className="text-right">{emp.firstName} {emp.lastName}</TableCell>
                            <TableCell className="text-right">
                              <span className="capitalize">{emp.role === 'admin' ? 'مدير نظام' : emp.role === 'manager' ? 'مدير قسم' : 'موظف'}</span>
                            </TableCell>
                            <TableCell className="text-left">
                              <Select onValueChange={(val) => handleUpdateRole(emp.id, val)} defaultValue={emp.role}>
                                <SelectTrigger className="w-[140px]">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent dir="rtl">
                                  <SelectItem value="admin">مدير نظام</SelectItem>
                                  <SelectItem value="manager">مدير قسم</SelectItem>
                                  <SelectItem value="employee">موظف</SelectItem>
                                </SelectContent>
                              </Select>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="maintenance">
          <Card className="shadow-lg border-none bg-red-50/50 backdrop-blur-sm border border-red-100">
            <CardHeader className="flex flex-row items-center gap-4 space-y-0">
              <div className="p-2 bg-red-500/10 rounded-lg text-red-600">
                <Database className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-red-600">أدوات الصيانة</CardTitle>
                <CardDescription>إجراءات قاعدة البيانات وإدارة النظام</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border border-red-100 bg-white space-y-3">
                  <p className="font-semibold text-sm">قاعدة البيانات</p>
                  <p className="text-xs text-muted-foreground">تحسين الأداء وتنظيف البيانات المؤقتة.</p>
                  <Button variant="destructive" size="sm" className="w-full" onClick={() => handleMaintenance("تنظيف قاعدة البيانات")}>تنظيف الآن</Button>
                </div>
                <div className="p-4 rounded-xl border border-red-100 bg-white space-y-3">
                  <p className="font-semibold text-sm">النسخ الاحتياطي</p>
                  <p className="text-xs text-muted-foreground">إنشاء نسخة احتياطية كاملة من البيانات.</p>
                  <Button variant="outline" size="sm" className="w-full" onClick={() => handleMaintenance("نسخ احتياطي")}>بدء النسخ</Button>
                </div>
                <div className="p-4 rounded-xl border border-red-100 bg-white space-y-3">
                  <p className="font-semibold text-sm">سجلات النظام</p>
                  <p className="text-xs text-muted-foreground">مسح سجلات الأخطاء القديمة (أكبر من 30 يوم).</p>
                  <Button variant="outline" size="sm" className="w-full" onClick={() => handleMaintenance("مسح السجلات")}>مسح السجلات</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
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
            <Plus className="w-4 h-4 mr-2" />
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
