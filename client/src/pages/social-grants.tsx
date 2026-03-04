import { useEmployees } from "@/hooks/use-employees";
import { Layout } from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Banknote, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SocialGrants() {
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
            <h1 className="text-3xl font-bold font-display">المنح الاجتماعية</h1>
            <p className="text-muted-foreground">قائمة المنح الاجتماعية للموظفين (60 د لكل عون)</p>
          </div>
          <Button onClick={handlePrint} variant="outline" className="gap-2">
            <Printer className="w-4 h-4" />
            طباعة القائمة
          </Button>
        </div>

        <Card className="print:shadow-none print:border-none">
          <CardHeader className="print:hidden">
            <CardTitle className="flex items-center gap-2 justify-end">
              <Banknote className="w-5 h-5 text-primary" />
              جدول صرف المنح
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="hidden print:block mb-8">
              <div className="flex justify-between items-start mb-6">
                <div className="text-right space-y-1">
                  <p className="font-bold text-lg">الجمهورية التونسية</p>
                  <p className="font-bold text-lg">وزارة الصحة</p>
                  <p className="font-bold text-lg">المستشفى المحلي بالمكناسي</p>
                </div>
                <div className="text-left">
                  <p>المكناسي في: {new Date().toLocaleDateString('ar-TN')}</p>
                </div>
              </div>
              <div className="text-center mt-10">
                <h1 className="text-2xl font-black underline underline-offset-8 decoration-2">قائمة المنح الاجتماعية للموظفين</h1>
                <p className="mt-4 text-lg">مبلغ المنحة: 60.000 د</p>
              </div>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right w-[80px]">ع/ر</TableHead>
                  <TableHead className="text-right">الاسم و اللقب</TableHead>
                  <TableHead className="text-right">المعرف الوحيد</TableHead>
                  <TableHead className="text-right">الصنف</TableHead>
                  <TableHead className="text-right">المبلغ (د)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employees?.map((employee, index) => (
                  <TableRow key={employee.id}>
                    <TableCell className="text-right font-medium">{index + 1}</TableCell>
                    <TableCell className="text-right">{employee.firstName} {employee.lastName}</TableCell>
                    <TableCell className="text-right font-mono">{employee.employeeNumber}</TableCell>
                    <TableCell className="text-right">{employee.category || "---"}</TableCell>
                    <TableCell className="text-right font-bold">60.000</TableCell>
                  </TableRow>
                ))}
                <TableRow className="bg-muted/50 font-bold">
                  <TableCell colSpan={4} className="text-left font-bold">المجموع الجملي:</TableCell>
                  <TableCell className="text-right">{(employees?.length || 0) * 60}.000</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
