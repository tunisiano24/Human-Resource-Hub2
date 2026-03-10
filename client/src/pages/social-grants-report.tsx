import { useEmployees } from "@/hooks/use-employees";
import { Layout } from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Banknote, Printer, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { ar } from "date-fns/locale";

export default function SocialGrantsReport() {
  const { data: employees, isLoading } = useEmployees();

  const handlePrint = () => {
    window.print();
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
        <div className="flex justify-between items-center flex-row-reverse print:hidden">
          <div>
            <h1 className="text-3xl font-bold font-display">الكشف الجملي للمنح الاجتماعية</h1>
            <p className="text-muted-foreground">تقرير شامل للمنح الموزعة على الموظفين.</p>
          </div>
          <Button onClick={handlePrint} variant="outline" className="gap-2">
            <Printer className="w-4 h-4" />
            طباعة الكشف
          </Button>
        </div>

        <Card className="print:shadow-none print:border-none">
          <CardHeader className="print:hidden">
            <CardTitle className="flex items-center gap-2 justify-end">
              <FileText className="w-5 h-5 text-primary" />
              كشف المنح
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <div className="hidden print:block mb-8">
              <div className="flex justify-between items-start mb-6 flex-row-reverse">
                <div className="text-right space-y-1">
                  <p className="font-bold text-lg text-right">الجمهورية التونسية</p>
                  <p className="font-bold text-lg text-right">وزارة الصحة</p>
                  <p className="font-bold text-lg text-right">المستشفى المحلي بالمكناسي</p>
                </div>
                <div className="text-left">
                  <p className="text-right">المكناسي في: {new Date().toLocaleDateString('ar-TN')}</p>
                </div>
              </div>
              <div className="text-center mt-10">
                <h1 className="text-2xl font-black underline underline-offset-8 decoration-2 text-center">الكشف الجملي للمنح الاجتماعية</h1>
              </div>
            </div>
            <Table dir="rtl">
              <TableHeader>
                <TableRow className="bg-muted/50 print:bg-muted/50">
                  <TableHead className="text-right whitespace-nowrap">ع/ر</TableHead>
                  <TableHead className="text-right whitespace-nowrap">المعرف الوحيد</TableHead>
                  <TableHead className="text-right whitespace-nowrap">الاسم و اللقب</TableHead>
                  <TableHead className="text-right whitespace-nowrap">الرتبة</TableHead>
                  <TableHead className="text-right whitespace-nowrap">تاريخ الانتداب</TableHead>
                  <TableHead className="text-right whitespace-nowrap">عيد الفطر</TableHead>
                  <TableHead className="text-right whitespace-nowrap">عيد الأضحى</TableHead>
                  <TableHead className="text-right whitespace-nowrap">العودة المدرسية</TableHead>
                  <TableHead className="text-right whitespace-nowrap">الودادية</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employees?.map((employee, index) => {
                  return (
                    <TableRow key={employee.id} className="print:border-b">
                      <TableCell className="text-right">{index + 1}</TableCell>
                      <TableCell className="text-right font-mono">{employee.employeeNumber}</TableCell>
                      <TableCell className="text-right font-medium">{employee.firstName} {employee.lastName}</TableCell>
                      <TableCell className="text-right">{employee.jobTitle}</TableCell>
                      <TableCell className="text-right">
                        {employee.startDate ? format(new Date(employee.startDate), "yyyy/MM/dd") : "---"}
                      </TableCell>
                      <TableCell className="text-right">100.000</TableCell>
                      <TableCell className="text-right">100.000</TableCell>
                      <TableCell className="text-right">60.000</TableCell>
                      <TableCell className="text-right">4.000</TableCell>
                    </TableRow>
                  );
                })}
                <TableRow className="bg-muted/30 font-bold print:bg-muted/30">
                  <TableCell colSpan={5} className="text-right font-bold text-lg">المجموع:</TableCell>
                  <TableCell colSpan={4} className="text-right text-lg">264.000</TableCell>
                </TableRow>
                <TableRow className="bg-primary/5 font-bold print:bg-primary/5">
                  <TableCell colSpan={5} className="text-right font-bold text-xl">المجموع الجملي للمنح:</TableCell>
                  <TableCell colSpan={4} className="text-right text-xl text-primary">
                    {((employees?.length || 0) * 264).toLocaleString('en-US', { minimumFractionDigits: 3 })}
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
            <div className="mt-8 hidden print:block">
              <div className="flex justify-between px-10">
                <div className="text-center">
                  <p className="font-bold underline">رئيس مصلحة الموارد البشرية</p>
                </div>
                <div className="text-center">
                  <p className="font-bold underline">مدير المستشفى</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
