import { useState } from "react";
import { useLeaves } from "@/hooks/use-leaves";
import { useEmployees } from "@/hooks/use-employees";
import { Layout } from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, Calendar, User, FileText, Activity } from "lucide-react";
import { type Employee } from "@shared/schema";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";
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

export default function LeaveHistory() {
  const [employeeNumber, setEmployeeNumber] = useState("");
  const [searchedEmployee, setSearchedEmployee] = useState<Employee | null>(null);
  const [balances, setBalances] = useState<{ 
    normal: number; 
    long: number; 
    annual: number;
    annualByYear: { year: number; used: number; total: number; remaining: number }[];
    exceptional: number;
    compensatory: number;
  } | null>(null);
  const { data: allEmployees } = useEmployees();
  const { data: allLeaves } = useLeaves();
  const { toast } = useToast();

  const handleSearch = () => {
    if (!employeeNumber.trim()) {
      toast({ title: "خطأ", description: "يرجى إدخال المعرف الوحيد للموظف", variant: "destructive" });
      return;
    }
    const emp = allEmployees?.find(e => e.employeeNumber === employeeNumber.trim());
    if (emp) {
      setSearchedEmployee(emp);
      
      // Calculate balances
      const currentYear = new Date().getFullYear();
      const lastThreeYears = [currentYear, currentYear - 1, currentYear - 2];
      const employeeLeaves = allLeaves?.filter(l => l.employeeId === emp.id && l.status === 'approved') || [];
      
      const normalSickDays = employeeLeaves
        .filter(l => (l.type === 'health_normal' || l.type === 'health') && new Date(l.startDate).getFullYear() === currentYear)
        .reduce((acc, l) => acc + Math.ceil((new Date(l.endDate).getTime() - new Date(l.startDate).getTime()) / (1000 * 60 * 60 * 24)), 0);
        
      const longSickDays = employeeLeaves
        .filter(l => l.type === 'health_long')
        .reduce((acc, l) => acc + Math.ceil((new Date(l.endDate).getTime() - new Date(l.startDate).getTime()) / (1000 * 60 * 60 * 24)), 0);

      const annualLeaveDaysLast3Years = employeeLeaves
        .filter(l => (l.type === 'vacation_annual' || l.type === 'vacation') && lastThreeYears.includes(new Date(l.startDate).getFullYear()))
        .reduce((acc, l) => acc + Math.ceil((new Date(l.endDate).getTime() - new Date(l.startDate).getTime()) / (1000 * 60 * 60 * 24)), 0);

      const annualByYear = lastThreeYears.slice().reverse().map(year => {
        const used = employeeLeaves
          .filter(l => (l.type === 'vacation_annual' || l.type === 'vacation') && new Date(l.startDate).getFullYear() === year)
          .reduce((acc, l) => acc + Math.ceil((new Date(l.endDate).getTime() - new Date(l.startDate).getTime()) / (1000 * 60 * 60 * 24)), 0);
        return {
          year,
          used,
          total: 30,
          remaining: Math.max(0, 30 - used)
        };
      });

      // Recalculate remaining balances correctly by year, starting from the oldest year
      // Total allowed in 3 years is 90 days.
      let totalUsed = annualLeaveDaysLast3Years;
      const optimizedAnnualByYear = [...lastThreeYears].reverse().map(year => {
        const yearTotal = 30;
        const yearUsed = Math.min(yearTotal, totalUsed);
        totalUsed -= yearUsed;
        return {
          year,
          used: yearUsed,
          total: yearTotal,
          remaining: yearTotal - yearUsed
        };
      }).reverse(); // Display in descending order (2026, 2025, 2024)

      const compensatoryDays = employeeLeaves
        .filter(l => l.type === 'compensatory' && new Date(l.startDate).getFullYear() === currentYear)
        .reduce((acc, l) => acc + Math.ceil((new Date(l.endDate).getTime() - new Date(l.startDate).getTime()) / (1000 * 60 * 60 * 24)), 0);

      const exceptionalDays = employeeLeaves
        .filter(l => l.type === 'exceptional' && new Date(l.startDate).getFullYear() === currentYear)
        .reduce((acc, l) => acc + Math.ceil((new Date(l.endDate).getTime() - new Date(l.startDate).getTime()) / (1000 * 60 * 60 * 24)), 0);

      setBalances({
        normal: 60 - normalSickDays,
        long: (5 * 365) - longSickDays,
        annual: 90 - annualLeaveDaysLast3Years,
        annualByYear: optimizedAnnualByYear,
        exceptional: 10 - exceptionalDays,
        compensatory: 15 - compensatoryDays
      });
    } else {
      setSearchedEmployee(null);
      setBalances(null);
      toast({ title: "غير موجود", description: "لم يتم العثور على موظف بهذا المعرف", variant: "destructive" });
    }
  };

  const getLeaveLabel = (type: string) => {
    return LEAVE_TYPES.find(t => t.value === type)?.label || type;
  };

  const employeeLeaves = searchedEmployee 
    ? allLeaves?.filter(l => l.employeeId === searchedEmployee.id)
    : [];

  const vacationAnnualLeaves = employeeLeaves?.filter(l => l.type === 'vacation_annual' || l.type === 'vacation') || [];
  const unpaidLeaves = employeeLeaves?.filter(l => l.type === 'unpaid') || [];
  const maternityLeaves = employeeLeaves?.filter(l => l.type === 'maternity') || [];
  const healthNormalLeaves = employeeLeaves?.filter(l => (l.type === 'health_normal' || l.type === 'health')) || [];
  const healthLongLeaves = employeeLeaves?.filter(l => l.type === 'health_long') || [];
  const otherLeaves = employeeLeaves?.filter(l => !['vacation_annual', 'vacation', 'unpaid', 'maternity', 'health_normal', 'health_long', 'health'].includes(l.type)) || [];

  return (
    <Layout>
      <div className="flex flex-col gap-8 text-right" dir="rtl">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight">سجل العطل</h1>
          <p className="text-muted-foreground">البحث والاطلاع على سجل الإجازات السنوية والمرضية للموظفين.</p>
        </div>

        {/* بطاقة البحث */}
        <Card className="border-primary/20 shadow-lg hover-elevate overflow-visible">
          <CardHeader className="bg-primary/5 pb-4">
            <CardTitle className="text-xl flex items-center gap-2">
              <Search className="w-5 h-5 text-primary" />
              البحث عن سجلات موظف
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="flex gap-4 max-w-md mx-auto sm:mx-0 flex-row-reverse">
              <Input 
                placeholder="أدخل المعرف الوحيد للموظف..." 
                value={employeeNumber}
                onChange={(e) => setEmployeeNumber(e.target.value)}
                className="text-right"
              />
              <Button onClick={handleSearch} className="gap-2 shrink-0">
                <Search className="w-4 h-4" />
                بحث
              </Button>
            </div>

            {searchedEmployee && (
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-top-4">
                <div className="space-y-4">
                  <h3 className="font-bold text-lg border-b pb-2 flex items-center gap-2">
                    <User className="w-5 h-5 text-primary" />
                    بيانات الموظف
                  </h3>
                  <div className="grid grid-cols-2 gap-y-2 text-sm">
                    <span className="text-muted-foreground">الاسم واللقب:</span>
                    <span className="font-medium">{searchedEmployee.firstName} {searchedEmployee.lastName}</span>
                    <span className="text-muted-foreground">المعرف الوحيد:</span>
                    <span className="font-mono">{searchedEmployee.employeeNumber}</span>
                    <span className="text-muted-foreground">رقم ب.ت.و:</span>
                    <span>{searchedEmployee.nationalId || "---"}</span>
                    <span className="text-muted-foreground">الحالة:</span>
                    <span>
                      <Badge variant={searchedEmployee.status === 'مباشر' ? "default" : "secondary"}>
                        {searchedEmployee.status}
                      </Badge>
                    </span>
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="font-bold text-lg border-b pb-2 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary" />
                    رصيد العطل المتبقي
                  </h3>
                  {balances && (
                    <div className="grid grid-cols-1 gap-y-3 text-sm">
                      <div className="space-y-2">
                        <span className="text-blue-800 font-medium block mb-1">تفاصيل عطلة الإستراحة (آخر 3 سنوات):</span>
                        <div className="grid grid-cols-3 gap-2">
                          {balances.annualByYear.map((item) => (
                            <div key={item.year} className="bg-blue-50 p-2 rounded border border-blue-100 text-center">
                              <div className="text-[10px] text-blue-600 font-bold">{item.year}</div>
                              <div className="text-sm font-bold text-blue-800">{item.remaining} يوم</div>
                              <div className="text-[10px] text-muted-foreground italic">مستهلك: {item.used}</div>
                            </div>
                          ))}
                        </div>
                        <div className="flex justify-between items-center bg-blue-600 p-2 rounded-lg text-white mt-1">
                          <span className="font-bold">الرصيد الجملي المتبقي:</span>
                          <span className="text-lg font-black">{balances.annual} يوم</span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center bg-emerald-50 p-2 rounded-lg border border-emerald-100">
                        <span className="text-emerald-800 font-medium">المرض العادي (المتبقي للسنة):</span>
                        <Badge className="bg-emerald-600">{balances.normal} يوم</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex justify-between items-center bg-amber-50 p-2 rounded-lg border border-amber-100">
                          <span className="text-amber-800 text-xs font-medium">الاستثنائية:</span>
                          <Badge className="bg-amber-600 h-5 px-1.5 text-[10px]">{balances.exceptional} يوم</Badge>
                        </div>
                        <div className="flex justify-between items-center bg-purple-50 p-2 rounded-lg border border-purple-100">
                          <span className="text-purple-800 text-xs font-medium">التعويضية:</span>
                          <Badge className="bg-purple-600 h-5 px-1.5 text-[10px]">{balances.compensatory} يوم</Badge>
                        </div>
                      </div>
                      <div className="flex justify-between items-center bg-red-50 p-2 rounded-lg border border-red-100">
                        <span className="text-red-800 font-medium">المرض طويل الأمد (المتبقي جملي):</span>
                        <Badge className="bg-red-600">
                          {Math.floor(balances.long / 30)} شهر و {balances.long % 30} يوم
                        </Badge>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {searchedEmployee && (
          <div className="grid grid-cols-1 gap-8 animate-in fade-in delay-150">
            {/* سجل الإجازات السنوية */}
            <Card className="hover-elevate overflow-visible">
              <CardHeader className="border-b bg-emerald-50/30 flex flex-row items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-600" />
                  سجل عطل الإستراحة السنوية
                </CardTitle>
                {balances && (
                  <Badge variant="outline" className="bg-white border-emerald-200 text-emerald-700 font-bold">
                    الرصيد المتبقي: {balances.annual} يوم
                  </Badge>
                )}
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead className="text-right">من</TableHead>
                      <TableHead className="text-right">إلى</TableHead>
                      <TableHead className="text-right">السبب</TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {vacationAnnualLeaves.length > 0 ? vacationAnnualLeaves.map((leave) => (
                      <TableRow key={leave.id} className="hover:bg-muted/10 transition-colors">
                        <TableCell>{format(new Date(leave.startDate), "yyyy-MM-dd")}</TableCell>
                        <TableCell>{format(new Date(leave.endDate), "yyyy-MM-dd")}</TableCell>
                        <TableCell>{leave.reason}</TableCell>
                        <TableCell>
                          <Badge variant={
                            leave.status === 'approved' ? 'default' : 
                            leave.status === 'rejected' ? 'destructive' : 'secondary'
                          }>
                            {leave.status === 'approved' ? 'مقبولة' : 
                             leave.status === 'rejected' ? 'مرفوضة' : 'قيد الانتظار'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    )) : (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-12 text-muted-foreground italic">
                          لا توجد عطل إستراحة سنوية مسجلة.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* سجل العطل دون أجر */}
            <Card className="hover-elevate overflow-visible">
              <CardHeader className="border-b bg-gray-50/30">
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5 text-gray-600" />
                  سجل العطل دون أجر
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead className="text-right">من</TableHead>
                      <TableHead className="text-right">إلى</TableHead>
                      <TableHead className="text-right">السبب</TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {unpaidLeaves.length > 0 ? unpaidLeaves.map((leave) => (
                      <TableRow key={leave.id} className="hover:bg-muted/10 transition-colors">
                        <TableCell>{format(new Date(leave.startDate), "yyyy-MM-dd")}</TableCell>
                        <TableCell>{format(new Date(leave.endDate), "yyyy-MM-dd")}</TableCell>
                        <TableCell>{leave.reason}</TableCell>
                        <TableCell>
                          <Badge variant={
                            leave.status === 'approved' ? 'default' : 
                            leave.status === 'rejected' ? 'destructive' : 'secondary'
                          }>
                            {leave.status === 'approved' ? 'مقبولة' : 
                             leave.status === 'rejected' ? 'مرفوضة' : 'قيد الانتظار'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    )) : (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-12 text-muted-foreground italic">
                          لا توجد عطل دون أجر مسجلة.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* سجل العطل الصحية */}
            <Card className="hover-elevate overflow-visible">
              <CardHeader className="border-b bg-red-50/30 flex flex-row items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Activity className="w-5 h-5 text-red-600" />
                  سجل العطل لأسباب صحية
                </CardTitle>
                {balances && (
                  <div className="flex gap-2">
                    <Badge variant="outline" className="bg-white border-blue-200 text-blue-700 text-[10px]">
                      عادي: {balances.normal} يوم
                    </Badge>
                    <Badge variant="outline" className="bg-white border-red-200 text-red-700 text-[10px]">
                      طويل: {Math.floor(balances.long / 30)} شهر و {balances.long % 30} يوم
                    </Badge>
                  </div>
                )}
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead className="text-right">من</TableHead>
                      <TableHead className="text-right">إلى</TableHead>
                      <TableHead className="text-right">النوع</TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {[...healthNormalLeaves, ...healthLongLeaves].length > 0 ? [...healthNormalLeaves, ...healthLongLeaves].map((leave) => (
                      <TableRow key={leave.id} className="hover:bg-muted/10 transition-colors">
                        <TableCell>{format(new Date(leave.startDate), "yyyy-MM-dd")}</TableCell>
                        <TableCell>{format(new Date(leave.endDate), "yyyy-MM-dd")}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={leave.type === 'health_long' ? "border-red-500 text-red-600" : "border-blue-500 text-blue-600"}>
                            {getLeaveLabel(leave.type)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={
                            leave.status === 'approved' ? 'default' : 
                            leave.status === 'rejected' ? 'destructive' : 'secondary'
                          }>
                            {leave.status === 'approved' ? 'مقبولة' : 
                             leave.status === 'rejected' ? 'مرفوضة' : 'قيد الانتظار'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    )) : (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-12 text-muted-foreground italic">
                          لا توجد عطل صحية مسجلة.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* سجل العطل الأخرى */}
            <Card className="hover-elevate overflow-visible">
              <CardHeader className="border-b bg-amber-50/30 flex flex-row items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-amber-600" />
                  سجل العطل الاستثنائية والتعويضية
                </CardTitle>
                {balances && (
                  <div className="flex gap-2">
                    <Badge variant="outline" className="bg-white border-amber-200 text-amber-700 text-[10px]">
                      إستثنائية: {balances.exceptional} يوم
                    </Badge>
                    <Badge variant="outline" className="bg-white border-purple-200 text-purple-700 text-[10px]">
                      تعويضية: {balances.compensatory} يوم
                    </Badge>
                  </div>
                )}
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/30">
                      <TableHead className="text-right">من</TableHead>
                      <TableHead className="text-right">إلى</TableHead>
                      <TableHead className="text-right">النوع</TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {otherLeaves.length > 0 ? otherLeaves.map((leave) => (
                      <TableRow key={leave.id} className="hover:bg-muted/10 transition-colors">
                        <TableCell>{format(new Date(leave.startDate), "yyyy-MM-dd")}</TableCell>
                        <TableCell>{format(new Date(leave.endDate), "yyyy-MM-dd")}</TableCell>
                        <TableCell>{getLeaveLabel(leave.type)}</TableCell>
                        <TableCell>
                          <Badge variant={
                            leave.status === 'approved' ? 'default' : 
                            leave.status === 'rejected' ? 'destructive' : 'secondary'
                          }>
                            {leave.status === 'approved' ? 'مقبولة' : 
                             leave.status === 'rejected' ? 'مرفوضة' : 'قيد الانتظار'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    )) : (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-12 text-muted-foreground italic">
                          لا توجد عطل إستثنائية أو تعويضية مسجلة.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
}
