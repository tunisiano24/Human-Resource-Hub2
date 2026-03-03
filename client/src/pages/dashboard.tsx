import { useEmployees } from "@/hooks/use-employees";
import { useDepartments } from "@/hooks/use-departments";
import { useLeaves } from "@/hooks/use-leaves";
import { StatCard } from "@/components/ui/stat-card";
import { Users, Building2, CalendarRange, CheckCircle2, UserPlus, FolderPlus, ClipboardList, History } from "lucide-react";
import { Layout } from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: employees = [] } = useEmployees();
  const { data: departments = [] } = useDepartments();
  const { data: leaves = [] } = useLeaves();

  const pendingLeaves = leaves.filter(l => l.status === "pending").length;
  const activeEmployees = employees.filter(e => e.isActive).length;

  const departmentData = departments.map(dept => ({
    name: dept.name,
    count: employees.filter(e => e.departmentId === dept.id).length
  }));

  const colors = ["#4f46e5", "#8b5cf6", "#ec4899", "#f43f5e", "#f59e0b", "#10b981"];

  return (
    <Layout>
      <div className="flex flex-col gap-1 text-right">
        <h1 className="text-3xl font-bold font-display tracking-tight text-foreground">لوحة التحكم</h1>
        <p className="text-muted-foreground">نظرة عامة على مقاييس الموارد البشرية في مؤسستك.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="إجمالي الموظفين"
          value={employees.length}
          description={`${activeEmployees} نشط الآن`}
          icon={Users}
          gradient="bg-blue-500"
          className="border-r-4 border-r-blue-500 border-l-0"
        />
        <StatCard
          title="الأقسام"
          value={departments.length}
          description="عبر المؤسسة"
          icon={Building2}
          gradient="bg-purple-500"
          className="border-r-4 border-r-purple-500 border-l-0"
        />
        <StatCard
          title="طلبات الإجازة المعلقة"
          value={pendingLeaves}
          description="تتطلب الموافقة"
          icon={CalendarRange}
          gradient="bg-amber-500"
          className="border-r-4 border-r-amber-500 border-l-0"
        />
        <StatCard
          title="معدل النشاط"
          value={`${employees.length ? Math.round((activeEmployees / employees.length) * 100) : 0}%`}
          description="الاحتفاظ بالموظفين"
          icon={CheckCircle2}
          gradient="bg-emerald-500"
          className="border-r-4 border-r-emerald-500 border-l-0"
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-right" dir="rtl">
        <Link href="/employees">
          <Button variant="outline" className="w-full h-24 flex flex-col gap-2 border-primary/20 hover:bg-primary/5 hover:border-primary transition-all">
            <UserPlus className="w-6 h-6 text-primary" />
            <span>إضافة موظف</span>
          </Button>
        </Link>
        <Link href="/leaves">
          <Button variant="outline" className="w-full h-24 flex flex-col gap-2 border-amber-500/20 hover:bg-amber-500/5 hover:border-amber-500 transition-all">
            <ClipboardList className="w-6 h-6 text-amber-500" />
            <span>طلب إجازة</span>
          </Button>
        </Link>
        <Link href="/leave-approval">
          <Button variant="outline" className="w-full h-24 flex flex-col gap-2 border-emerald-500/20 hover:bg-emerald-500/5 hover:border-emerald-500 transition-all">
            <CheckCircle2 className="w-6 h-6 text-emerald-500" />
            <span>الموافقة على العطل</span>
          </Button>
        </Link>
        <Link href="/activity-logs">
          <Button variant="outline" className="w-full h-24 flex flex-col gap-2 border-purple-500/20 hover:bg-purple-500/5 hover:border-purple-500 transition-all">
            <History className="w-6 h-6 text-purple-500" />
            <span>سجل النشاطات</span>
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-right">
        <Card className="lg:col-span-2 shadow-lg border-none bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>الموظفون حسب القسم</CardTitle>
          </CardHeader>
          <CardContent className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentData}>
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} orientation="right" />
                <Tooltip 
                  cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', textAlign: 'right' }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {departmentData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="shadow-lg border-none bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle>طلبات الإجازة الأخيرة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {leaves.slice(0, 5).map((leave) => {
                const employee = employees.find(e => e.id === leave.employeeId);
                return (
                  <div key={leave.id} className="flex items-center justify-between group flex-row-reverse">
                    <div className="flex items-center gap-3 flex-row-reverse">
                      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                        {employee?.firstName[0]}{employee?.lastName[0]}
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium group-hover:text-primary transition-colors">
                          {employee?.firstName} {employee?.lastName}
                        </p>
                        <p className="text-xs text-muted-foreground capitalize">{leave.type === 'vacation' ? 'إجازة' : leave.type}</p>
                      </div>
                    </div>
                    <span className={cn(
                      "px-2 py-1 text-[10px] uppercase font-bold rounded-full border",
                      leave.status === 'approved' ? "bg-emerald-100 text-emerald-700 border-emerald-200" :
                      leave.status === 'rejected' ? "bg-red-100 text-red-700 border-red-200" :
                      "bg-amber-100 text-amber-700 border-amber-200"
                    )}>
                      {leave.status === 'approved' ? 'مقبول' : leave.status === 'rejected' ? 'مرفوض' : 'معلق'}
                    </span>
                  </div>
                );
              })}
              {leaves.length === 0 && (
                <div className="text-center py-8 text-muted-foreground text-sm">لا توجد طلبات حديثة</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
