import { useLeaves, useUpdateLeaveStatus } from "@/hooks/use-leaves";
import { useEmployees } from "@/hooks/use-employees";
import { Layout } from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Check, X, Clock, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";

const LEAVE_TYPES: Record<string, string> = {
  "vacation_annual": "عطلة إستراحة سنوية",
  "vacation": "عطلة إستراحة سنوية",
  "unpaid": "عطلة دون أجر",
  "exceptional": "عطلة إستثنائية",
  "maternity": "عطلة ولادة وأمومة",
  "health_normal": "عطلة لأسباب صحية (مرض عادي)",
  "health": "عطلة لأسباب صحية (مرض عادي)",
  "health_long": "عطلة لأسباب صحية (مرض طويل الأمد)",
  "compensatory": "عطلة تعويضية"
};

export default function LeaveApproval() {
  const { user } = useAuth();
  const { data: leaves, isLoading: leavesLoading } = useLeaves();
  const { data: employees } = useEmployees();
  const updateStatus = useUpdateLeaveStatus();
  const { toast } = useToast();

  const currentUserEmployee = employees?.find(e => e.userId === user?.id);
  const isAdmin = user?.role === 'admin' || currentUserEmployee?.role === 'admin';

  if (!user || !isAdmin) {
    return <Redirect to="/" />;
  }

  const pendingLeaves = leaves?.filter(l => l.status === 'pending') || [];

  const handleAction = async (id: number, status: 'approved' | 'rejected') => {
    try {
      await updateStatus.mutateAsync({ id, status });
      toast({
        title: status === 'approved' ? "تمت الموافقة" : "تم الرفض",
        description: `تم تحديث حالة الطلب بنجاح`,
      });
    } catch (error) {
      toast({
        title: "خطأ",
        description: "فشل تحديث حالة الطلب",
        variant: "destructive",
      });
    }
  };

  return (
    <Layout>
      <div className="flex flex-col gap-6 text-right" dir="rtl">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">الموافقة على الإجازات</h1>
          <p className="text-muted-foreground mt-2">إدارة طلبات الإجازات المعلقة للموظفين</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-500" />
              الطلبات المعلقة ({pendingLeaves.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">الموظف</TableHead>
                  <TableHead className="text-right">النوع</TableHead>
                  <TableHead className="text-right">من</TableHead>
                  <TableHead className="text-right">إلى</TableHead>
                  <TableHead className="text-right">السبب</TableHead>
                  <TableHead className="text-left px-6">العمليات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingLeaves.length > 0 ? pendingLeaves.map((leave) => {
                  const employee = employees?.find(e => e.id === leave.employeeId);
                  return (
                    <TableRow key={leave.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2 justify-end">
                          <span>{employee ? `${employee.firstName} ${employee.lastName}` : "موظف غير معروف"}</span>
                          <User className="w-4 h-4 text-muted-foreground" />
                        </div>
                      </TableCell>
                      <TableCell>{LEAVE_TYPES[leave.type] || leave.type}</TableCell>
                      <TableCell>{format(new Date(leave.startDate), "yyyy-MM-dd")}</TableCell>
                      <TableCell>{format(new Date(leave.endDate), "yyyy-MM-dd")}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{leave.reason || "---"}</TableCell>
                      <TableCell className="text-left px-6">
                        <div className="flex items-center gap-2">
                          <Button 
                            size="sm" 
                            variant="default" 
                            className="bg-emerald-600 hover:bg-emerald-700"
                            onClick={() => handleAction(leave.id, 'approved')}
                            disabled={updateStatus.isPending}
                          >
                            <Check className="w-4 h-4 ml-1" />
                            موافقة
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => handleAction(leave.id, 'rejected')}
                            disabled={updateStatus.isPending}
                          >
                            <X className="w-4 h-4 ml-1" />
                            رفض
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                }) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-10 text-muted-foreground italic">
                      لا توجد طلبات معلقة حالياً.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
