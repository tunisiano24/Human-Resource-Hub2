import { Layout } from "@/components/layout/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Attendance } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Clock, LogIn, LogOut, Loader2, MapPin, CalendarDays } from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function AttendancePage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: employee } = useQuery({
    queryKey: ["/api/employees"],
    select: (data: any[]) => data.find(e => e.userId === user?.id)
  });

  const { data: todayRecord, isLoading: loadingToday } = useQuery<Attendance | null>({
    queryKey: ["/api/attendance/today", employee?.id],
    enabled: !!employee?.id,
    queryFn: async () => {
      const res = await fetch(`/api/attendance/today?employeeId=${employee.id}`);
      if (!res.ok) return null;
      return res.json();
    }
  });

  const { data: history, isLoading: loadingHistory } = useQuery<Attendance[]>({
    queryKey: ["/api/attendance", employee?.id],
    enabled: !!employee?.id,
    queryFn: async () => {
      const res = await fetch(`/api/attendance?employeeId=${employee.id}`);
      if (!res.ok) return [];
      return res.json();
    }
  });

  const checkInMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/attendance", {
        employeeId: employee?.id,
        date: new Date().toISOString(),
        checkIn: new Date().toISOString(),
        status: "present",
        location: "office"
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/attendance/today", employee?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/attendance", employee?.id] });
      toast({ title: "تم تسجيل الحضور", description: "نتمنى لك يوماً سعيداً" });
    }
  });

  const checkOutMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("PUT", `/api/attendance/${todayRecord?.id}`, {
        checkOut: new Date().toISOString()
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/attendance/today", employee?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/attendance", employee?.id] });
      toast({ title: "تم تسجيل الانصراف", description: "عمل رائع اليوم" });
    }
  });

  if (!employee) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[60vh]">
          <p className="text-muted-foreground">عذراً، يجب أن تكون موظفاً مسجلاً للوصول لهذه الصفحة.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex flex-col gap-1 text-right">
        <h1 className="text-3xl font-bold font-display tracking-tight text-foreground">الحضور والانصراف</h1>
        <p className="text-muted-foreground">سجل حضورك اليومي وتابع سجل حضورك.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-8 text-right" dir="rtl">
        {/* Action Card */}
        <Card className="shadow-lg border-none bg-white/80 backdrop-blur-sm md:col-span-1 h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 justify-end">
              تسجيل اليوم
              <Clock className="w-5 h-5 text-primary" />
            </CardTitle>
            <CardDescription>
              {format(new Date(), "EEEE, d MMMM yyyy", { locale: ar })}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 rounded-xl bg-secondary/30 space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="font-semibold">{todayRecord?.checkIn ? format(new Date(todayRecord.checkIn), "hh:mm a") : "--:--"}</span>
                <span className="text-muted-foreground">وقت الحضور</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="font-semibold">{todayRecord?.checkOut ? format(new Date(todayRecord.checkOut), "hh:mm a") : "--:--"}</span>
                <span className="text-muted-foreground">وقت الانصراف</span>
              </div>
            </div>

            {!todayRecord?.checkIn ? (
              <Button 
                className="w-full h-12 text-lg shadow-lg shadow-primary/20"
                onClick={() => checkInMutation.mutate()}
                disabled={checkInMutation.isPending}
              >
                {checkInMutation.isPending ? <Loader2 className="animate-spin ml-2" /> : <LogIn className="ml-2 w-5 h-5" />}
                تسجيل حضور
              </Button>
            ) : !todayRecord?.checkOut ? (
              <Button 
                variant="outline"
                className="w-full h-12 text-lg border-primary text-primary hover:bg-primary/5"
                onClick={() => checkOutMutation.mutate()}
                disabled={checkOutMutation.isPending}
              >
                {checkOutMutation.isPending ? <Loader2 className="animate-spin ml-2" /> : <LogOut className="ml-2 w-5 h-5" />}
                تسجيل انصراف
              </Button>
            ) : (
              <div className="text-center p-4 rounded-xl border border-emerald-100 bg-emerald-50/50 text-emerald-700 font-medium">
                تم اكتمال سجل اليوم بنجاح
              </div>
            )}

            <div className="flex items-center gap-2 justify-center text-xs text-muted-foreground">
              <MapPin className="w-3 h-3" />
              الموقع: مكتب المؤسسة الرئيسي
            </div>
          </CardContent>
        </Card>

        {/* History Card */}
        <Card className="shadow-lg border-none bg-white/80 backdrop-blur-sm md:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle className="flex items-center gap-2">
              سجل الحضور الأخير
              <CalendarDays className="w-5 h-5 text-primary" />
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingHistory ? (
              <div className="p-12 flex justify-center"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">التاريخ</TableHead>
                    <TableHead className="text-right">الحضور</TableHead>
                    <TableHead className="text-right">الانصراف</TableHead>
                    <TableHead className="text-right">الحالة</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history?.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell className="text-right font-medium">
                        {format(new Date(record.date), "d MMM yyyy", { locale: ar })}
                      </TableCell>
                      <TableCell className="text-right">
                        {record.checkIn ? format(new Date(record.checkIn), "hh:mm a") : "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        {record.checkOut ? format(new Date(record.checkOut), "hh:mm a") : "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={record.status === 'present' ? 'outline' : 'destructive'} className={record.status === 'present' ? 'text-emerald-600 border-emerald-200 bg-emerald-50' : ''}>
                          {record.status === 'present' ? 'حاضر' : record.status === 'late' ? 'متأخر' : 'غائب'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {history?.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-12 text-muted-foreground">
                        لا توجد سجلات سابقة.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
