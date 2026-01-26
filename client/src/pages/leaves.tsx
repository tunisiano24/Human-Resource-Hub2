import { useState } from "react";
import { useLeaves, useCreateLeave, useUpdateLeave } from "@/hooks/use-leaves";
import { useEmployees } from "@/hooks/use-employees";
import { Layout } from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Search, Check, X, Calendar, User, FileText, Activity } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertLeaveSchema, type InsertLeave, type Employee } from "@shared/schema";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Leaves() {
  const { user } = useAuth();
  const [employeeNumber, setEmployeeNumber] = useState("");
  const [searchedEmployee, setSearchedEmployee] = useState<Employee | null>(null);
  const { data: allEmployees } = useEmployees();
  const { data: allLeaves, isLoading: leavesLoading } = useLeaves();
  const { toast } = useToast();

  // Filter employee for role check
  const currentUserEmployee = allEmployees?.find(e => e.userId === user?.id);

  // Filter announcements for current user (if needed in other contexts, but here for role)
  const isAdmin = currentUserEmployee?.role === 'admin';

  const handleSearch = () => {
    if (!employeeNumber.trim()) {
      toast({ title: "خطأ", description: "يرجى إدخال المعرف الوحيد للموظف", variant: "destructive" });
      return;
    }
    const emp = allEmployees?.find(e => e.employeeNumber === employeeNumber.trim());
    if (emp) {
      setSearchedEmployee(emp);
    } else {
      setSearchedEmployee(null);
      toast({ title: "غير موجود", description: "لم يتم العثور على موظف بهذا المعرف", variant: "destructive" });
    }
  };

  const employeeLeaves = searchedEmployee 
    ? allLeaves?.filter(l => l.employeeId === searchedEmployee.id)
    : [];

  const vacationLeaves = employeeLeaves?.filter(l => l.type === 'vacation') || [];
  const sickLeaves = employeeLeaves?.filter(l => l.type === 'sick') || [];

  return (
    <Layout>
      <div className="flex flex-col gap-8 text-right" dir="rtl">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight">إدارة الإجازات</h1>
          <p className="text-muted-foreground">تتبع طلبات الإجازات السنوية والمرضية للموظفين.</p>
        </div>

        {/* بطاقة البحث */}
        <Card className="border-primary/20 shadow-lg hover-elevate overflow-visible">
          <CardHeader className="bg-primary/5 pb-4">
            <CardTitle className="text-xl flex items-center gap-2">
              <Search className="w-5 h-5 text-primary" />
              البحث عن سجلات موظف
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex gap-4 max-w-md mx-auto sm:mx-0 flex-row-reverse">
              <Input 
                placeholder="أدخل المعرف الوحيد للموظف..." 
                value={employeeNumber}
                onChange={(e) => setEmployeeNumber(e.target.value)}
                className="text-right"
              />
              <Button onClick={handleSearch} className="gap-2 shrink-0">
                <Search className="w-4 h-4" />
                بحث
              </Button>
            </div>

            {searchedEmployee && (
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-top-4">
                <div className="space-y-4">
                  <h3 className="font-bold text-lg border-b pb-2 flex items-center gap-2">
                    <User className="w-5 h-5 text-primary" />
                    بيانات الموظف
                  </h3>
                  <div className="grid grid-cols-2 gap-y-2 text-sm">
                    <span className="text-muted-foreground">الاسم واللقب:</span>
                    <span className="font-medium">{searchedEmployee.firstName} {searchedEmployee.lastName}</span>
                    <span className="text-muted-foreground">المعرف الوحيد:</span>
                    <span className="font-mono">{searchedEmployee.employeeNumber}</span>
                    <span className="text-muted-foreground">رقم ب.ت.و:</span>
                    <span>{searchedEmployee.nationalId || "---"}</span>
                    <span className="text-muted-foreground">الحالة:</span>
                    <span>
                      <Badge variant={searchedEmployee.status === 'مباشر' ? "default" : "secondary"}>
                        {searchedEmployee.status}
                      </Badge>
                    </span>
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="font-bold text-lg border-b pb-2 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary" />
                    تفاصيل التعيين
                  </h3>
                  <div className="grid grid-cols-2 gap-y-2 text-sm">
                    <span className="text-muted-foreground">تاريخ الإنتداب:</span>
                    <span>{format(new Date(searchedEmployee.startDate), "yyyy-MM-dd")}</span>
                    <span className="text-muted-foreground">الصنف:</span>
                    <span>{searchedEmployee.category || "---"}</span>
                    <span className="text-muted-foreground">الرتبة:</span>
                    <span>{searchedEmployee.rank || "---"}</span>
                    <span className="text-muted-foreground">الخطة:</span>
                    <span>{searchedEmployee.position || "---"}</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {searchedEmployee && (
          <div className="grid grid-cols-1 gap-8 animate-in fade-in delay-150">
            {/* سجل الإجازات السنوية */}
            <Card className="hover-elevate overflow-visible">
              <CardHeader className="border-b bg-emerald-50/30">
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-600" />
                  سجل الإجازات السنوية
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead className="text-right">من</TableHead>
                      <TableHead className="text-right">إلى</TableHead>
                      <TableHead className="text-right">السبب</TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vacationLeaves.length > 0 ? vacationLeaves.map((leave) => (
                      <TableRow key={leave.id} className="hover:bg-muted/10 transition-colors">
                        <TableCell>{format(new Date(leave.startDate), "yyyy-MM-dd")}</TableCell>
                        <TableCell>{format(new Date(leave.endDate), "yyyy-MM-dd")}</TableCell>
                        <TableCell>{leave.reason}</TableCell>
                        <TableCell>
                          <Badge variant={
                            leave.status === 'approved' ? 'default' : 
                            leave.status === 'rejected' ? 'destructive' : 'secondary'
                          }>
                            {leave.status === 'approved' ? 'مقبولة' : 
                             leave.status === 'rejected' ? 'مرفوضة' : 'قيد الانتظار'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    )) : (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-12 text-muted-foreground italic">
                          لا توجد إجازات سنوية مسجلة.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* سجل الإجازات المرضية */}
            <Card className="hover-elevate overflow-visible">
              <CardHeader className="border-b bg-red-50/30">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Activity className="w-5 h-5 text-red-600" />
                  سجل الإجازات المرضية
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead className="text-right">من</TableHead>
                      <TableHead className="text-right">إلى</TableHead>
                      <TableHead className="text-right">السبب</TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sickLeaves.length > 0 ? sickLeaves.map((leave) => (
                      <TableRow key={leave.id} className="hover:bg-muted/10 transition-colors">
                        <TableCell>{format(new Date(leave.startDate), "yyyy-MM-dd")}</TableCell>
                        <TableCell>{format(new Date(leave.endDate), "yyyy-MM-dd")}</TableCell>
                        <TableCell>{leave.reason}</TableCell>
                        <TableCell>
                          <Badge variant={
                            leave.status === 'approved' ? 'default' : 
                            leave.status === 'rejected' ? 'destructive' : 'secondary'
                          }>
                            {leave.status === 'approved' ? 'مقبولة' : 
                             leave.status === 'rejected' ? 'مرفوضة' : 'قيد الانتظار'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    )) : (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-12 text-muted-foreground italic">
                          لا توجد إجازات مرضية مسجلة.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        )}

        {/* الطلبات العامة (تظهر فقط عند عدم وجود بحث) */}
        {!searchedEmployee && (
          <div className="space-y-4">
            <div className="flex justify-between items-center flex-row-reverse">
              <h2 className="text-2xl font-bold font-display">طلبات الإجازات العامة</h2>
              <LeaveDialog />
            </div>
            <div className="bg-white rounded-2xl shadow-md border border-border/50 overflow-hidden">
              {leavesLoading ? (
                <div className="p-12 flex justify-center"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead className="text-right">الموظف</TableHead>
                      <TableHead className="text-right">النوع</TableHead>
                      <TableHead className="text-right">الفترة</TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                      <TableHead className="text-left">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allLeaves?.map((leave) => (
                      <TableRow key={leave.id} className="hover:bg-muted/10">
                        <TableCell className="text-right font-medium">
                          {allEmployees?.find(e => e.id === leave.employeeId)?.firstName} {allEmployees?.find(e => e.id === leave.employeeId)?.lastName}
                        </TableCell>
                        <TableCell className="text-right">
                          {leave.type === 'sick' ? 'مرضية' : leave.type === 'vacation' ? 'سنوية' : 'أخرى'}
                        </TableCell>
                        <TableCell className="text-right text-muted-foreground">
                          {format(new Date(leave.startDate), "MMM d", { locale: ar })} - {format(new Date(leave.endDate), "MMM d", { locale: ar })}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant={
                            leave.status === 'approved' ? 'default' : 
                            leave.status === 'rejected' ? 'destructive' : 'secondary'
                          }>
                            {leave.status === 'approved' ? 'مقبولة' : 
                             leave.status === 'rejected' ? 'مرفوضة' : 'قيد الانتظار'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-left">
                          {leave.status === 'pending' && isAdmin && (
                            <div className="flex gap-2">
                              <StatusButton leaveId={leave.id} status="approved" icon={<Check className="w-4 h-4" />} />
                              <StatusButton leaveId={leave.id} status="rejected" icon={<X className="w-4 h-4" />} />
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

function StatusButton({ leaveId, status, icon }: { leaveId: number, status: string, icon: React.ReactNode }) {
  const updateLeave = useUpdateLeave();
  return (
    <Button 
      variant="ghost" 
      size="icon" 
      className={status === 'approved' ? "text-emerald-600 hover:bg-emerald-50" : "text-destructive hover:bg-destructive/5"}
      onClick={() => updateLeave.mutate({ id: leaveId, status })}
      disabled={updateLeave.isPending}
    >
      {icon}
    </Button>
  );
}

function LeaveDialog() {
  const [open, setOpen] = useState(false);
  const createLeave = useCreateLeave();
  const { data: employees } = useEmployees();
  const { user } = useAuth();
  const { toast } = useToast();

  const currentUserEmployee = employees?.find(e => e.userId === user?.id);

  const form = useForm<InsertLeave>({
    resolver: zodResolver(insertLeaveSchema),
    defaultValues: {
      employeeId: currentUserEmployee?.id || 0,
      type: "vacation",
      startDate: new Date(),
      endDate: new Date(),
      reason: "",
      status: "pending",
    },
  });

  const onSubmit = async (data: InsertLeave) => {
    try {
      await createLeave.mutateAsync(data);
      toast({ title: "تم بنجاح", description: "تم إرسال طلب الإجازة" });
      setOpen(false);
      form.reset();
    } catch (error) {
      toast({ title: "خطأ", description: "فشل في إرسال الطلب", variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 shadow-lg shadow-primary/25">
          <Plus className="w-4 h-4" />
          طلب إجازة
        </Button>
      </DialogTrigger>
      <DialogContent className="text-right overflow-visible" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right">طلب إجازة جديد</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>نوع الإجازة</Label>
            <Select onValueChange={(v) => form.setValue("type", v)} defaultValue="vacation">
              <SelectTrigger className="text-right"><SelectValue /></SelectTrigger>
              <SelectContent dir="rtl">
                <SelectItem value="vacation">سنوية</SelectItem>
                <SelectItem value="sick">مرضية</SelectItem>
                <SelectItem value="personal">شخصية</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>تاريخ البدء</Label>
              <Input type="date" {...form.register("startDate")} className="text-right" />
            </div>
            <div className="space-y-2">
              <Label>تاريخ الانتهاء</Label>
              <Input type="date" {...form.register("endDate")} className="text-right" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>السبب</Label>
            <Input {...form.register("reason")} className="text-right" placeholder="اكتب سبب طلب الإجازة..." />
          </div>
          <Button type="submit" className="w-full h-11" disabled={createLeave.isPending}>
            {createLeave.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
            إرسال الطلب
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
