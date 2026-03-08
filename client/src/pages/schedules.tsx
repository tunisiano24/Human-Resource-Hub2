import { useState } from "react";
import { useSchedules, useCreateSchedule, useDeleteSchedule } from "@/hooks/use-shifts";
import { useShifts } from "@/hooks/use-shifts";
import { useEmployees } from "@/hooks/use-employees";
import { Layout } from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Trash2, Calendar } from "lucide-react";
import { useForm } from "react-hook-form";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { insertScheduleSchema, type InsertSchedule } from "@shared/schema";
import { zodResolver } from "@hookform/resolvers/zod";

export default function Schedules() {
  const { data: schedules, isLoading } = useSchedules();
  const { data: shifts } = useShifts();
  const { data: employees } = useEmployees();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const createSchedule = useCreateSchedule();
  const deleteSchedule = useDeleteSchedule();

  const form = useForm<InsertSchedule>({
    resolver: zodResolver(insertScheduleSchema),
    defaultValues: {
      employeeId: 0,
      departmentId: 0,
      shiftId: 0,
      date: new Date(),
      status: "scheduled",
    },
  });

  const handleDelete = async (id: number) => {
    if (!confirm("هل أنت متأكد من الحذف؟")) return;
    try {
      await deleteSchedule.mutateAsync(id);
      toast({ title: "تم الحذف", description: "تم حذف الجدولة بنجاح" });
    } catch (error) {
      toast({ title: "خطأ", description: "فشل في حذف الجدولة", variant: "destructive" });
    }
  };

  const onSubmit = async (data: InsertSchedule) => {
    try {
      await createSchedule.mutateAsync(data);
      toast({ title: "نجح", description: "تم إضافة جدولة جديدة" });
      setIsOpen(false);
      form.reset();
    } catch (error) {
      toast({ title: "خطأ", description: "فشل في إضافة الجدولة", variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center p-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex flex-col gap-6 text-right" dir="rtl">
        <div className="flex justify-between items-center flex-row-reverse">
          <div>
            <h1 className="text-3xl font-bold font-display">جدولة الورديات</h1>
            <p className="text-muted-foreground">إدارة جدول الموظفين على الورديات المختلفة</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 shadow-lg">
                <Plus className="w-4 h-4" />
                إضافة جدولة
              </Button>
            </DialogTrigger>
            <DialogContent className="text-right" dir="rtl">
              <DialogHeader>
                <DialogTitle className="text-right">إضافة جدولة جديدة</DialogTitle>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label>الموظف</Label>
                  <Select onValueChange={(v) => form.setValue("employeeId", Number(v))}>
                    <SelectTrigger className="text-right">
                      <SelectValue placeholder="اختر موظف..." />
                    </SelectTrigger>
                    <SelectContent dir="rtl">
                      {employees?.map((e) => (
                        <SelectItem key={e.id} value={String(e.id)}>
                          {e.firstName} {e.lastName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>الورديّة</Label>
                  <Select onValueChange={(v) => form.setValue("shiftId", Number(v))}>
                    <SelectTrigger className="text-right">
                      <SelectValue placeholder="اختر ورديّة..." />
                    </SelectTrigger>
                    <SelectContent dir="rtl">
                      {shifts?.map((s) => (
                        <SelectItem key={s.id} value={String(s.id)}>
                          {s.name} ({s.startTime} - {s.endTime})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>التاريخ</Label>
                  <Input type="date" {...form.register("date")} className="text-right" />
                </div>
                <Button type="submit" className="w-full" disabled={createSchedule.isPending}>
                  إضافة
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 justify-end">
              <Calendar className="w-5 h-5 text-primary" />
              جدول الورديات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="text-right">الموظف</TableHead>
                    <TableHead className="text-right">الورديّة</TableHead>
                    <TableHead className="text-right">التاريخ</TableHead>
                    <TableHead className="text-right">الوقت</TableHead>
                    <TableHead className="text-right">الحالة</TableHead>
                    <TableHead className="text-left">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {schedules?.map((schedule) => (
                    <TableRow key={schedule.id} className="hover:bg-muted/5">
                      <TableCell className="text-right font-medium">
                        {schedule.employee?.firstName} {schedule.employee?.lastName}
                      </TableCell>
                      <TableCell className="text-right">{schedule.shift?.name}</TableCell>
                      <TableCell className="text-right">
                        {format(new Date(schedule.date), "yyyy/MM/dd", { locale: ar })}
                      </TableCell>
                      <TableCell className="text-right text-sm text-muted-foreground">
                        {schedule.shift?.startTime} - {schedule.shift?.endTime}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={schedule.status === "completed" ? "default" : "secondary"}>
                          {schedule.status === "completed" ? "مكتملة" : schedule.status === "scheduled" ? "مجدولة" : "ملغاة"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-left">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:bg-destructive/5"
                          onClick={() => handleDelete(schedule.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
