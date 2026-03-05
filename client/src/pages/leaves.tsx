import { useState } from "react";
import { useLeaves, useCreateLeave, useUpdateLeave, useDeleteLeave } from "@/hooks/use-leaves";
import { useEmployees } from "@/hooks/use-employees";
import { Layout } from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Check, X, Search, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertLeaveSchema, type InsertLeave } from "@shared/schema";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

const LEAVE_TYPES = [
  { value: "vacation_annual", label: "عطلة إستراحة سنوية" },
  { value: "vacation", label: "عطلة إستراحة سنوية" },
  { value: "unpaid", label: "عطلة دون أجر" },
  { value: "exceptional", label: "عطلة إستثنائية" },
  { value: "maternity", label: "عطلة ولادة وأمومة" },
  { value: "health_normal", label: "عطلة لأسباب صحية (مرض عادي)" },
  { value: "health", label: "عطلة لأسباب صحية (مرض عادي)" },
  { value: "health_long", label: "عطلة لأسباب صحية (مرض طويل الأمد)" },
  { value: "compensatory", label: "عطلة تعويضية" }
];

export default function Leaves() {
  const { user } = useAuth();
  const { data: allEmployees } = useEmployees();
  const { data: allLeaves, isLoading: leavesLoading } = useLeaves();
  const { toast } = useToast();

  const currentUserEmployee = allEmployees?.find(e => e.userId === user?.id);
  const isAdmin = currentUserEmployee?.role === 'admin' || user?.role === 'admin';

  const getLeaveLabel = (type: string) => {
    return LEAVE_TYPES.find(t => t.value === type)?.label || type;
  };

  const deleteLeaveMutation = useDeleteLeave();

  const handleDelete = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذا الطلب؟")) return;
    try {
      await deleteLeaveMutation.mutateAsync(id);
      toast({ title: "تم الحذف", description: "تم حذف طلب الإجازة بنجاح" });
    } catch (error) {
      toast({ title: "خطأ", description: "فشل في حذف الطلب", variant: "destructive" });
    }
  };

  return (
    <Layout>
      <div className="flex flex-col gap-8 text-right" dir="rtl">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight">إدارة الإجازات</h1>
          <p className="text-muted-foreground">تتبع طلبات الإجازات المختلفة للموظفين.</p>
        </div>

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
                        {getLeaveLabel(leave.type)}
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
                        <div className="flex gap-2">
                          {leave.status === 'pending' && isAdmin && (
                            <>
                              <StatusButton leaveId={leave.id} status="approved" icon={<Check className="w-4 h-4" />} />
                              <StatusButton leaveId={leave.id} status="rejected" icon={<X className="w-4 h-4" />} />
                            </>
                          )}
                          {(isAdmin || leave.status !== 'approved') && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive hover:bg-destructive/5"
                              onClick={() => handleDelete(leave.id)}
                              disabled={deleteLeaveMutation.isPending}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {allLeaves?.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-12 text-muted-foreground italic">
                        لا توجد طلبات إجازة حالية.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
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
  const [employeeNumber, setEmployeeNumber] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState<{ id: number; name: string; normalBalance: number; longBalance: number; annualBalance: number } | null>(null);
  const { data: allLeaves } = useLeaves();
  const createLeave = useCreateLeave();
  const { data: employees } = useEmployees();
  const { user } = useAuth();
  const { toast } = useToast();

  const currentUserEmployee = employees?.find(e => e.userId === user?.id);

  const form = useForm<InsertLeave>({
    resolver: zodResolver(insertLeaveSchema),
    defaultValues: {
      employeeId: currentUserEmployee?.id || 0,
      type: "vacation_annual",
      startDate: new Date(),
      endDate: new Date(),
      reason: "",
      status: "pending",
    },
  });

  const handleSearchEmployee = () => {
    const emp = employees?.find(e => e.employeeNumber === employeeNumber.trim());
    if (emp) {
      // Calculate balances
      const currentYear = new Date().getFullYear();
      const lastThreeYears = [currentYear, currentYear - 1, currentYear - 2];
      const employeeLeaves = allLeaves?.filter(l => l.employeeId === emp.id && l.status === 'approved') || [];
      
      const normalSickDays = employeeLeaves
        .filter(l => (l.type === 'health_normal' || l.type === 'health') && new Date(l.startDate).getFullYear() === currentYear)
        .reduce((acc, l) => acc + Math.ceil((new Date(l.endDate).getTime() - new Date(l.startDate).getTime()) / (1000 * 60 * 60 * 24)), 0);
        
      const longSickDays = employeeLeaves
        .filter(l => l.type === 'health_long')
        .reduce((acc, l) => acc + Math.ceil((new Date(l.endDate).getTime() - new Date(l.startDate).getTime()) / (1000 * 60 * 60 * 24)), 0);

      const annualLeaveDaysLast3Years = employeeLeaves
        .filter(l => (l.type === 'vacation_annual' || l.type === 'vacation') && lastThreeYears.includes(new Date(l.startDate).getFullYear()))
        .reduce((acc, l) => acc + Math.ceil((new Date(l.endDate).getTime() - new Date(l.startDate).getTime()) / (1000 * 60 * 60 * 24)), 0);

      const annualByYear = [...lastThreeYears].reverse().map(year => {
        const yearTotal = 30;
        const yearUsed = Math.min(yearTotal, annualLeaveDaysLast3Years);
        // This is a simplified calculation for the dialog display
        return { year, remaining: yearTotal - yearUsed };
      });

      // Calculate other balances
      const exceptionalDays = employeeLeaves
        .filter(l => l.type === 'exceptional' && new Date(l.startDate).getFullYear() === currentYear)
        .reduce((acc, l) => acc + Math.ceil((new Date(l.endDate).getTime() - new Date(l.startDate).getTime()) / (1000 * 60 * 60 * 24)), 0);

      const compensatoryDays = employeeLeaves
        .filter(l => l.type === 'compensatory' && new Date(l.startDate).getFullYear() === currentYear)
        .reduce((acc, l) => acc + Math.ceil((new Date(l.endDate).getTime() - new Date(l.startDate).getTime()) / (1000 * 60 * 60 * 24)), 0);

      setSelectedEmployee({ 
        id: emp.id, 
        name: `${emp.firstName} ${emp.lastName}`,
        normalBalance: 60 - normalSickDays,
        longBalance: (5 * 365) - longSickDays,
        annualBalance: 90 - annualLeaveDaysLast3Years,
        exceptionalBalance: 10 - exceptionalDays,
        compensatoryBalance: 15 - compensatoryDays,
        gender: emp.gender
      });
      form.setValue("employeeId", emp.id);
      toast({ title: "تم العثور على الموظف", description: `${emp.firstName} ${emp.lastName}` });
    } else {
      setSelectedEmployee(null);
      toast({ title: "خطأ", description: "لم يتم العثور على موظف بهذا المعرف", variant: "destructive" });
    }
  };

  const onSubmit = async (data: InsertLeave) => {
    if (data.employeeId === 0) {
      toast({ title: "خطأ", description: "يرجى اختيار موظف أولاً", variant: "destructive" });
      return;
    }

    const start = new Date(data.startDate);
    const end = new Date(data.endDate);
    const daysRequested = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

    if (data.type === 'health_normal' && selectedEmployee && daysRequested > selectedEmployee.normalBalance) {
      toast({ title: "خطأ في الرصيد", description: `رصيد المرض العادي المتبقي (${selectedEmployee.normalBalance} يوم) لا يكفي`, variant: "destructive" });
      return;
    }

    if (data.type === 'health_long' && selectedEmployee && daysRequested > selectedEmployee.longBalance) {
      toast({ title: "خطأ في الرصيد", description: `رصيد المرض طويل الأمد المتبقي (${Math.floor(selectedEmployee.longBalance / 30)} شهر) لا يكفي`, variant: "destructive" });
      return;
    }

    if (data.type === 'vacation_annual' && selectedEmployee && daysRequested > selectedEmployee.annualBalance) {
      toast({ title: "خطأ في الرصيد", description: `رصيد العطلة السنوية للسنوات الـ3 الأخيرة المتبقي (${selectedEmployee.annualBalance} يوم) لا يكفي`, variant: "destructive" });
      return;
    }

    try {
      await createLeave.mutateAsync(data);
      toast({ title: "تم بنجاح", description: "تم إرسال طلب الإجازة" });
      setOpen(false);
      form.reset();
      setSelectedEmployee(null);
      setEmployeeNumber("");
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
      <DialogContent className="text-right sm:max-w-[500px]" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right">طلب إجازة جديد</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2 text-right">
            <Label>المعرف الوحيد للموظف</Label>
            <div className="flex gap-2">
              <Input 
                value={employeeNumber}
                onChange={(e) => setEmployeeNumber(e.target.value)}
                placeholder="أدخل المعرف الوحيد..."
                className="text-right"
              />
              <Button type="button" variant="outline" size="icon" onClick={handleSearchEmployee}>
                <Search className="w-4 h-4" />
              </Button>
            </div>
            {selectedEmployee && (
              <div className="space-y-1 mt-2">
                <p className="text-sm text-emerald-600 font-medium">
                  الموظف المختار: {selectedEmployee.name}
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs bg-muted p-2 rounded-md">
                  <div>
                    <span className="text-muted-foreground">رصيد السنوية (3 سنوات): </span>
                    <span className={selectedEmployee.annualBalance < 5 ? "text-destructive font-bold" : "text-primary"}>
                      {selectedEmployee.annualBalance} يوم
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">رصيد المرض العادي (السنة): </span>
                    <span className={selectedEmployee.normalBalance < 10 ? "text-destructive font-bold" : "text-primary"}>
                      {selectedEmployee.normalBalance} يوم
                    </span>
                  </div>
                  <div className="col-span-2 mt-1 pt-1 border-t border-border/50 grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-muted-foreground">رصيد الاستثنائية: </span>
                      <span className={selectedEmployee.exceptionalBalance < 2 ? "text-destructive font-bold" : "text-primary"}>
                        {selectedEmployee.exceptionalBalance} يوم
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">رصيد التعويضية: </span>
                      <span className={selectedEmployee.compensatoryBalance < 2 ? "text-destructive font-bold" : "text-primary"}>
                        {selectedEmployee.compensatoryBalance} يوم
                      </span>
                    </div>
                  </div>
                  <div className="col-span-2 mt-1 pt-1 border-t border-border/50">
                    <span className="text-muted-foreground">رصيد المرض الطويل: </span>
                    <span className={selectedEmployee.longBalance < 30 ? "text-destructive font-bold" : "text-primary"}>
                      {Math.floor(selectedEmployee.longBalance / 30)} شهر و {selectedEmployee.longBalance % 30} يوم
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2 text-right">
              <Label>نوع الإجازة</Label>
              <Select onValueChange={(v) => form.setValue("type", v)} defaultValue="vacation_annual">
                <SelectTrigger className="text-right">
                  <SelectValue placeholder="اختر نوع الإجازة" />
                </SelectTrigger>
                <SelectContent dir="rtl">
                  {LEAVE_TYPES.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 text-right">
                <Label>تاريخ البدء</Label>
                <Input type="date" {...form.register("startDate")} className="text-right" />
              </div>
              <div className="space-y-2 text-right">
                <Label>تاريخ الانتهاء</Label>
                <Input type="date" {...form.register("endDate")} className="text-right" />
              </div>
            </div>
            <div className="space-y-2 text-right">
              <Label>السبب</Label>
              <Input {...form.register("reason")} className="text-right" placeholder="اكتب سبب طلب الإجازة..." />
            </div>
            <Button type="submit" className="w-full h-11" disabled={createLeave.isPending}>
              {createLeave.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
              إرسال الطلب
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
