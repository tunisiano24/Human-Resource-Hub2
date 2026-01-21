import { useState } from "react";
import { useLeaves, useCreateLeave, useUpdateLeave } from "@/hooks/use-leaves";
import { useEmployees } from "@/hooks/use-employees";
import { Layout } from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Loader2, Plus, CheckCircle, XCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertLeaveSchema } from "@shared/schema";
import { z } from "zod";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

export default function Leaves() {
  const { data: leaves, isLoading } = useLeaves();
  const { data: employees } = useEmployees();
  const updateLeave = useUpdateLeave();
  const { toast } = useToast();

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await updateLeave.mutateAsync({ id, status });
      toast({ title: "Success", description: `Leave request ${status}` });
    } catch (error) {
      toast({ title: "Error", description: "Failed to update status", variant: "destructive" });
    }
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-right flex-row-reverse">
        <div className="text-right">
          <h1 className="text-3xl font-bold font-display">طلبات الإجازة</h1>
          <p className="text-muted-foreground">إدارة طلبات وقت الفراغ.</p>
        </div>
        <LeaveRequestDialog />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-border/50 overflow-hidden text-right">
        {isLoading ? (
          <div className="p-12 flex justify-center"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
        ) : (
          <Table dir="rtl">
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-right">الموظف</TableHead>
                <TableHead className="text-right">النوع</TableHead>
                <TableHead className="text-right">التواريخ</TableHead>
                <TableHead className="text-right">السبب</TableHead>
                <TableHead className="text-right">الحالة</TableHead>
                <TableHead className="text-left">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leaves?.map((leave) => {
                const employee = employees?.find(e => e.id === leave.employeeId);
                const typeMap: Record<string, string> = {
                  vacation: "إجازة",
                  sick: "مرضية",
                  personal: "شخصية",
                  other: "أخرى"
                };
                const statusMap: Record<string, string> = {
                  pending: "معلق",
                  approved: "مقبول",
                  rejected: "مرفوض"
                };

                return (
                  <TableRow key={leave.id} className="hover:bg-muted/30">
                    <TableCell className="text-right">
                      <div className="font-medium">{employee?.firstName} {employee?.lastName}</div>
                      <div className="text-xs text-muted-foreground">{employee?.jobTitle}</div>
                    </TableCell>
                    <TableCell className="text-right">{typeMap[leave.type] || leave.type}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex flex-col text-sm">
                        <span>{format(new Date(leave.startDate), "MMM d")} - {format(new Date(leave.endDate), "MMM d, yyyy")}</span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs truncate text-muted-foreground text-right">{leave.reason}</TableCell>
                    <TableCell className="text-right">
                      <Badge 
                        variant="outline" 
                        className={
                          leave.status === 'approved' ? "bg-emerald-100 text-emerald-700 border-emerald-200" :
                          leave.status === 'rejected' ? "bg-red-100 text-red-700 border-red-200" :
                          "bg-amber-100 text-amber-700 border-amber-200"
                        }
                      >
                        {statusMap[leave.status] || leave.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-left">
                      {leave.status === 'pending' && (
                        <div className="flex justify-start gap-2">
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                            onClick={() => handleStatusChange(leave.id, "approved")}
                            disabled={updateLeave.isPending}
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleStatusChange(leave.id, "rejected")}
                            disabled={updateLeave.isPending}
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {leaves?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    لا توجد طلبات إجازة.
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

function LeaveRequestDialog() {
  const [open, setOpen] = useState(false);
  const { data: employees } = useEmployees();
  const createLeave = useCreateLeave();
  const { toast } = useToast();

  // Extend schema for form handling (string -> date coercion)
  const formSchema = insertLeaveSchema.extend({
    employeeId: z.coerce.number(),
    startDate: z.preprocess((arg) => (typeof arg === "string" ? new Date(arg) : arg), z.date()),
    endDate: z.preprocess((arg) => (typeof arg === "string" ? new Date(arg) : arg), z.date()),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: "vacation",
      reason: "",
      status: "pending",
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      await createLeave.mutateAsync(data);
      toast({ title: "تم بنجاح", description: "تم تقديم طلب الإجازة بنجاح" });
      setOpen(false);
      form.reset();
    } catch (error) {
      toast({ title: "خطأ", description: "فشل في تقديم الطلب", variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="shadow-lg shadow-primary/25">
          <Plus className="w-4 h-4 ml-2" />
          طلب جديد
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] text-right" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right">طلب إجازة جديد</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="employee">الموظف</Label>
            <Select 
              onValueChange={(val) => form.setValue("employeeId", parseInt(val))}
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
            {form.formState.errors.employeeId && <p className="text-xs text-destructive">الموظف مطلوب</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">نوع الإجازة</Label>
            <Select 
              onValueChange={(val) => form.setValue("type", val)}
              defaultValue="vacation"
            >
              <SelectTrigger className="text-right">
                <SelectValue placeholder="اختر النوع" />
              </SelectTrigger>
              <SelectContent dir="rtl">
                <SelectItem value="vacation">إجازة سنوية</SelectItem>
                <SelectItem value="sick">إجازة مرضية</SelectItem>
                <SelectItem value="personal">شخصية</SelectItem>
                <SelectItem value="other">أخرى</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">من</Label>
              <Input type="date" {...form.register("startDate")} className="text-right" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">إلى</Label>
              <Input type="date" {...form.register("endDate")} className="text-right" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">السبب</Label>
            <Textarea {...form.register("reason")} placeholder="يرجى توضيح سبب طلب هذه الإجازة باختصار." className="text-right" />
            {form.formState.errors.reason && <p className="text-xs text-destructive">{form.formState.errors.reason.message}</p>}
          </div>

          <div className="flex justify-start pt-4">
            <Button type="submit" disabled={createLeave.isPending}>
              {createLeave.isPending ? <Loader2 className="animate-spin ml-2 h-4 w-4" /> : null}
              تقديم الطلب
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
