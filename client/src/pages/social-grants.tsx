import { useState } from "react";
import { useEmployees } from "@/hooks/use-employees";
import { Layout } from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Loader2, Banknote, Printer, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const GRANT_TYPES = [
  { id: "aid_fitr", name: "منحة عيد الفطر" },
  { id: "aid_adha", name: "منحة عيد الأضحى" },
  { id: "back_to_school", name: "منحة العودة المدرسية" }
];

export default function SocialGrants() {
  const { data: employees, isLoading } = useEmployees();
  const [selectedGrant, setSelectedGrant] = useState<string | null>(null);

  const handlePrint = () => {
    window.print();
  };

  const grantName = GRANT_TYPES.find(g => g.id === selectedGrant)?.name;
  const grantAmount = (selectedGrant === "aid_fitr" || selectedGrant === "aid_adha") ? 100 : 60;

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
            <p className="text-muted-foreground">إدارة وصرف المنح الاجتماعية للموظفين.</p>
          </div>
          {selectedGrant && (
            <Button onClick={handlePrint} variant="outline" className="gap-2">
              <Printer className="w-4 h-4" />
              طباعة القائمة
            </Button>
          )}
        </div>

        <Card className="print:hidden">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 justify-end text-lg">
              <Search className="w-5 h-5 text-primary" />
              إعدادات القائمة
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-w-md ml-auto space-y-4">
              <div className="space-y-2">
                <Label>نوع المنحة الاجتماعية</Label>
                <Select onValueChange={setSelectedGrant} value={selectedGrant || undefined}>
                  <SelectTrigger className="text-right">
                    <SelectValue placeholder="اختر نوع المنحة..." />
                  </SelectTrigger>
                  <SelectContent dir="rtl">
                    {GRANT_TYPES.map(grant => (
                      <SelectItem key={grant.id} value={grant.id}>
                        {grant.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {selectedGrant ? (
          <Card className="print:shadow-none print:border-none">
            <CardHeader className="print:hidden">
              <CardTitle className="flex items-center gap-2 justify-end">
                <Banknote className="w-5 h-5 text-primary" />
                جدول صرف {grantName}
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
                  <h1 className="text-2xl font-black underline underline-offset-8 decoration-2 text-right">قائمة {grantName}</h1>
                  <p className="mt-4 text-lg text-right">مبلغ المنحة: {grantAmount}.000 د لكل عون</p>
                </div>
              </div>
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead className="text-right w-[80px]">ع/ر</TableHead>
                    <TableHead className="text-right">الاسم و اللقب</TableHead>
                    <TableHead className="text-right">المعرف الوحيد</TableHead>
                    <TableHead className="text-right">الصنف</TableHead>
                    <TableHead className="text-right">المبلغ (د)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employees?.map((employee, index) => (
                    <TableRow key={employee.id} className="hover:bg-muted/5 transition-colors">
                      <TableCell className="text-right font-medium">{index + 1}</TableCell>
                      <TableCell className="text-right">{employee.firstName} {employee.lastName}</TableCell>
                      <TableCell className="text-right font-mono">{employee.employeeNumber}</TableCell>
                      <TableCell className="text-right">{employee.category || "---"}</TableCell>
                      <TableCell className="text-right font-bold">{grantAmount}.000</TableCell>
                    </TableRow>
                  ))}
                  <TableRow className="bg-primary/5 font-bold">
                    <TableCell colSpan={4} className="text-right font-bold text-lg">المجموع الجملي للمنحة:</TableCell>
                    <TableCell className="text-right text-lg text-primary">{(employees?.length || 0) * grantAmount}.000</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ) : (
          <div className="py-20 text-center bg-muted/20 rounded-2xl border-2 border-dashed border-border/50 print:hidden">
            <Banknote className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground font-medium">يرجى اختيار نوع المنحة الاجتماعية من الأعلى لعرض القائمة</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
