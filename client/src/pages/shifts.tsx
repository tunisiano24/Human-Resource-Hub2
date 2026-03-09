import { useState } from "react";
import { useShifts } from "@/hooks/use-shifts";
import { Layout } from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Trash2, Settings } from "lucide-react";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { insertShiftSchema, type InsertShift } from "@shared/schema";
import { zodResolver } from "@hookform/resolvers/zod";

export default function Shifts() {
  const { data: shifts, isLoading } = useShifts();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  const form = useForm<InsertShift>({
    resolver: zodResolver(insertShiftSchema),
    defaultValues: {
      name: "",
      startTime: "08:00",
      endTime: "16:00",
      description: "",
      isActive: true,
    },
  });

  const handleDelete = async (id: number) => {
    if (!confirm("هل أنت متأكد من حذف هذه الورديّة؟")) return;
    try {
      const res = await fetch(`/api/shifts/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete shift");
      toast({ title: "تم الحذف", description: "تم حذف الورديّة بنجاح" });
      window.location.reload();
    } catch (error) {
      const message = error instanceof Error ? error.message : "فشل في حذف الورديّة";
      toast({ title: "خطأ", description: message, variant: "destructive" });
    }
  };

  const onSubmit = async (data: InsertShift) => {
    try {
      const res = await fetch("/api/shifts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      const responseData = await res.json();
      if (!res.ok) {
        throw new Error(responseData.message || "Failed to create shift");
      }
      toast({ title: "نجح", description: "تم إضافة ورديّة جديدة" });
      setIsOpen(false);
      form.reset();
      window.location.reload();
    } catch (error) {
      const message = error instanceof Error ? error.message : "فشل في إضافة الورديّة";
      toast({ title: "خطأ", description: message, variant: "destructive" });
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
            <h1 className="text-3xl font-bold font-display">إعدادات الورديات</h1>
            <p className="text-muted-foreground">إدارة الورديات والمناوبات المختلفة</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 shadow-lg shadow-primary/25">
                <Plus className="w-4 h-4" />
                إضافة ورديّة
              </Button>
            </DialogTrigger>
            <DialogContent className="text-right" dir="rtl">
              <DialogHeader>
                <DialogTitle className="text-right">إضافة ورديّة جديدة</DialogTitle>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-2">
                  <Label>اسم الورديّة</Label>
                  <Input 
                    {...form.register("name")} 
                    placeholder="مثال: صباح" 
                    className="text-right"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>وقت البداية</Label>
                    <Input type="time" {...form.register("startTime")} className="text-right" />
                  </div>
                  <div className="space-y-2">
                    <Label>وقت النهاية</Label>
                    <Input type="time" {...form.register("endTime")} className="text-right" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>الوصف</Label>
                  <Input 
                    {...form.register("description")} 
                    placeholder="وصف اختياري للورديّة" 
                    className="text-right"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                  إضافة الورديّة
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 justify-end">
              <Settings className="w-5 h-5 text-primary" />
              قائمة الورديات
            </CardTitle>
          </CardHeader>
          <CardContent>
            {shifts && shifts.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <p>لا توجد ورديات محددة. أضف ورديّة أولاً.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead className="text-right">الاسم</TableHead>
                      <TableHead className="text-right">وقت البداية</TableHead>
                      <TableHead className="text-right">وقت النهاية</TableHead>
                      <TableHead className="text-right">الوصف</TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                      <TableHead className="text-left">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {shifts?.map((shift) => (
                      <TableRow key={shift.id} className="hover:bg-muted/5">
                        <TableCell className="text-right font-medium">{shift.name}</TableCell>
                        <TableCell className="text-right">{shift.startTime}</TableCell>
                        <TableCell className="text-right">{shift.endTime}</TableCell>
                        <TableCell className="text-right text-sm text-muted-foreground">
                          {shift.description || "---"}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant={shift.isActive ? "default" : "secondary"}>
                            {shift.isActive ? "نشطة" : "غير نشطة"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-left">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-muted-foreground hover:text-destructive"
                            onClick={() => handleDelete(shift.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
