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
import { Loader2, Plus, Check, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertLeaveSchema, type InsertLeave } from "@shared/schema";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";

export default function Leaves() {
  const { user } = useAuth();
  const { data: allEmployees } = useEmployees();
  const { data: allLeaves, isLoading: leavesLoading } = useLeaves();
  const { toast } = useToast();

  const currentUserEmployee = allEmployees?.find(e => e.userId === user?.id);
  const isAdmin = currentUserEmployee?.role === 'admin' || user?.role === 'admin';

  return (
    <Layout>
      <div className="flex flex-col gap-8 text-right" dir="rtl">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight">إدارة الإجازات</h1>
          <p className="text-muted-foreground">تتبع طلبات الإجازات السنوية والمرضية للموظفين.</p>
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
      <DialogContent className="text-right" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right">طلب إجازة جديد</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2 text-right">
            <Label>الموظف</Label>
            <Select 
              onValueChange={(val) => form.setValue("employeeId", parseInt(val))}
              defaultValue={currentUserEmployee?.id?.toString()}
            >
              <SelectTrigger className="text-right">
                <SelectValue placeholder="اختر الموظف" />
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
          <div className="space-y-2 text-right">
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
      </DialogContent>
    </Dialog>
  );
}
