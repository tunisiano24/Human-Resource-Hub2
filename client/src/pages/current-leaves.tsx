import { useLeaves } from "@/hooks/use-leaves";
import { useEmployees } from "@/hooks/use-employees";
import { Layout } from "@/components/layout/layout";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { format, isWithinInterval, startOfDay, endOfDay } from "date-fns";
import { ar } from "date-fns/locale";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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

export default function CurrentLeaves() {
  const { data: allEmployees } = useEmployees();
  const { data: allLeaves, isLoading: leavesLoading } = useLeaves();

  const getLeaveLabel = (type: string) => {
    return LEAVE_TYPES.find(t => t.value === type)?.label || type;
  };

  const today = startOfDay(new Date());
  
  const currentLeaves = allLeaves?.filter(leave => {
    if (leave.status !== 'approved') return false;
    const start = startOfDay(new Date(leave.startDate));
    const end = endOfDay(new Date(leave.endDate));
    return isWithinInterval(today, { start, end });
  });

  return (
    <Layout>
      <div className="flex flex-col gap-8 text-right" dir="rtl">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight">العطل الجارية</h1>
          <p className="text-muted-foreground">قائمة الموظفين الموجودين حالياً في عطلة بتاريخ {format(today, "PPP", { locale: ar })}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">إجمالي العطل الجارية</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{currentLeaves?.length || 0}</div>
            </CardContent>
          </Card>
        </div>

        <div className="bg-white rounded-2xl shadow-md border border-border/50 overflow-hidden">
          {leavesLoading ? (
            <div className="p-12 flex justify-center"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30">
                  <TableHead className="text-right">الموظف</TableHead>
                  <TableHead className="text-right">المعرف الوحيد</TableHead>
                  <TableHead className="text-right">نوع العطلة</TableHead>
                  <TableHead className="text-right">تاريخ البدء</TableHead>
                  <TableHead className="text-right">تاريخ الانتهاء</TableHead>
                  <TableHead className="text-right">المدة المتبقية</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentLeaves?.map((leave) => {
                  const employee = allEmployees?.find(e => e.id === leave.employeeId);
                  const endDate = endOfDay(new Date(leave.endDate));
                  const diffTime = endDate.getTime() - today.getTime();
                  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                  
                  return (
                    <TableRow key={leave.id} className="hover:bg-muted/10">
                      <TableCell className="text-right font-medium">
                        {employee?.firstName} {employee?.lastName}
                      </TableCell>
                      <TableCell className="text-right">
                        {employee?.employeeNumber}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                          {getLeaveLabel(leave.type)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {format(new Date(leave.startDate), "PPP", { locale: ar })}
                      </TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {format(new Date(leave.endDate), "PPP", { locale: ar })}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-bold text-orange-600">
                          {diffDays} أيام متبقية
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {(!currentLeaves || currentLeaves.length === 0) && !leavesLoading && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-muted-foreground italic">
                      لا توجد عطل جارية حالياً.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </Layout>
  );
}
