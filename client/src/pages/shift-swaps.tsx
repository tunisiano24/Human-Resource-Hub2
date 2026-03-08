import { useState } from "react";
import { useShiftSwapRequests, useCreateShiftSwap, useUpdateShiftSwap } from "@/hooks/use-shifts";
import { useEmployees } from "@/hooks/use-employees";
import { Layout } from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Check, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
import { insertShiftSwapRequestSchema, type InsertShiftSwapRequest } from "@shared/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth } from "@/hooks/use-auth";

export default function ShiftSwaps() {
  const { data: requests, isLoading } = useShiftSwapRequests();
  const { data: employees } = useEmployees();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const createSwap = useCreateShiftSwap();
  const updateSwap = useUpdateShiftSwap();

  const form = useForm<InsertShiftSwapRequest>({
    resolver: zodResolver(insertShiftSwapRequestSchema),
    defaultValues: {
      requesterId: 0,
      recipientId: 0,
      requestedDate: new Date(),
      swapDate: new Date(),
      reason: "",
    },
  });

  const handleApprove = async (id: number) => {
    try {
      await updateSwap.mutateAsync({ id, status: "approved" });
      toast({ title: "تمت الموافقة", description: "تم قبول طلب التبديل" });
    } catch (error) {
      toast({ title: "خطأ", description: "فشل في الموافقة", variant: "destructive" });
    }
  };

  const handleReject = async (id: number) => {
    try {
      await updateSwap.mutateAsync({ id, status: "rejected" });
      toast({ title: "تم الرفض", description: "تم رفض طلب التبديل" });
    } catch (error) {
      toast({ title: "خطأ", description: "فشل في الرفض", variant: "destructive" });
    }
  };

  const onSubmit = async (data: InsertShiftSwapRequest) => {
    try {
      await createSwap.mutateAsync(data);
      toast({ title: "نجح", description: "تم إرسال طلب التبديل" });
      setIsOpen(false);
      form.reset();
    } catch (error) {
      toast({ title: "خطأ", description: "فشل في إرسال الطلب", variant: "destructive" });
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
            <h1 className="text-3xl font-bold font-display">تبديل الورديات</h1>
            <p className="text-muted-foreground">إدارة طلبات تبديل الورديات بين الموظفين</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 shadow-lg">
                <Plus className="w-4 h-4" />
                طلب تبديل
              </Button>
            </DialogTrigger>
            <DialogContent className="text-right" dir="rtl" style={{ maxWidth: "500px" }}>
              <DialogHeader>
                <DialogTitle className="text-right">طلب تبديل ورديّة</DialogTitle>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label>الموظف المطلوب</Label>
                  <Select onValueChange={(v) => form.setValue("recipientId", Number(v))}>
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
                  <Label>تاريخ ورديّتك</Label>
                  <input type="date" {...form.register("requestedDate")} className="w-full px-3 py-2 border rounded text-right" />
                </div>
                <div className="space-y-2">
                  <Label>تاريخ الورديّة المطلوبة</Label>
                  <input type="date" {...form.register("swapDate")} className="w-full px-3 py-2 border rounded text-right" />
                </div>
                <div className="space-y-2">
                  <Label>السبب</Label>
                  <Textarea {...form.register("reason")} placeholder="اشرح سبب طلب التبديل..." className="text-right" />
                </div>
                <Button type="submit" className="w-full" disabled={createSwap.isPending}>
                  إرسال الطلب
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>طلبات التبديل</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="text-right">الطالب</TableHead>
                    <TableHead className="text-right">المطلوب</TableHead>
                    <TableHead className="text-right">تاريخ الطلب</TableHead>
                    <TableHead className="text-right">الحالة</TableHead>
                    <TableHead className="text-left">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests?.map((req) => (
                    <TableRow key={req.id} className="hover:bg-muted/5">
                      <TableCell className="text-right">
                        {employees?.find((e) => e.id === req.requesterId)?.firstName}
                      </TableCell>
                      <TableCell className="text-right">
                        {employees?.find((e) => e.id === req.recipientId)?.firstName}
                      </TableCell>
                      <TableCell className="text-right">
                        {format(new Date(req.createdAt), "yyyy/MM/dd")}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={req.status === "approved" ? "default" : req.status === "rejected" ? "destructive" : "secondary"}>
                          {req.status === "approved" ? "موافق عليه" : req.status === "rejected" ? "مرفوض" : "قيد الانتظار"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-left">
                        {req.status === "pending" && req.recipientId === (employees?.find((e) => e.userId === user?.id)?.id ?? 0) && (
                          <div className="flex gap-2">
                            <Button variant="ghost" size="icon" className="text-emerald-600 hover:bg-emerald-50" onClick={() => handleApprove(req.id)}>
                              <Check className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/5" onClick={() => handleReject(req.id)}>
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        )}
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
