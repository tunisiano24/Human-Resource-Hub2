import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, History, User } from "lucide-react";
import { type ActivityLog, type User as UserType } from "@shared/schema";

type ActivityLogWithUser = ActivityLog & { user?: UserType };

export default function ActivityLogsPage() {
  const { data: logs, isLoading } = useQuery<ActivityLogWithUser[]>({
    queryKey: ["/api/activity-logs"],
  });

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
        <div>
          <h1 className="text-3xl font-bold font-display">سجل النشاطات</h1>
          <p className="text-muted-foreground">تتبع جميع العمليات التي تمت في النظام</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 justify-end">
              <History className="w-5 h-5 text-primary" />
              سجل العمليات
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">المستخدم</TableHead>
                  <TableHead className="text-right">النشاط</TableHead>
                  <TableHead className="text-right">النوع</TableHead>
                  <TableHead className="text-right">التفاصيل</TableHead>
                  <TableHead className="text-right">الوقت</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs?.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2 justify-end">
                        <span>{log.user ? `${log.user.firstName} ${log.user.lastName}` : "نظام"}</span>
                        <User className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{log.action}</TableCell>
                    <TableCell className="text-right">{log.entityType || "---"}</TableCell>
                    <TableCell className="text-right max-w-xs truncate">{log.details || "---"}</TableCell>
                    <TableCell className="text-right">
                      {new Date(log.timestamp).toLocaleString('ar-TN')}
                    </TableCell>
                  </TableRow>
                ))}
                {logs?.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      لا توجد نشاطات مسجلة بعد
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
