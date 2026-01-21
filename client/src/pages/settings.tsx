import { Layout } from "@/components/layout/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Settings, Shield, Database, Bell, Globe, UserCheck, Lock, Pencil } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useState } from "react";

export default function SettingsPage() {
  const { toast } = useToast();
  const [permissionsOpen, setPermissionsOpen] = useState(false);

  const handleMaintenance = (action: string) => {
    toast({
      title: "عملية صيانة",
      description: `تم بدء عملية: ${action}`,
    });
  };

  const savePermissions = () => {
    toast({
      title: "تم الحفظ",
      description: "تم تحديث مصفوفة الصلاحيات بنجاح.",
    });
    setPermissionsOpen(false);
  };

  return (
    <Layout>
      <div className="flex flex-col gap-1 text-right">
        <h1 className="text-3xl font-bold font-display tracking-tight text-foreground">الإعدادات والنظام</h1>
        <p className="text-muted-foreground">إدارة إعدادات المؤسسة، الصيانة، وصلاحيات الوصول.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 text-right" dir="rtl">
        {/* Organization Settings */}
        <Card className="shadow-lg border-none bg-white/80 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center gap-4 space-y-0">
            <div className="p-2 bg-primary/10 rounded-lg text-primary">
              <Globe className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <CardTitle>إعدادات المؤسسة</CardTitle>
              <CardDescription>المعلومات العامة واللغة</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>اسم المؤسسة</Label>
              <Input defaultValue="NexHR" className="text-right" />
            </div>
            <div className="space-y-2">
              <Label>البريد الإلكتروني للنظام</Label>
              <Input defaultValue="admin@nexhr.com" type="email" className="text-right" />
            </div>
            <div className="flex items-center justify-between py-2">
              <Label>تفعيل الوضع الداكن تلقائياً</Label>
              <Switch />
            </div>
          </CardContent>
        </Card>

        {/* Permissions Management */}
        <Card className="shadow-lg border-none bg-white/80 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center gap-4 space-y-0">
            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-600">
              <Lock className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <CardTitle>إدارة الصلاحيات</CardTitle>
              <CardDescription>تحديد أذونات الأدوار الوظيفية</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">الدور</TableHead>
                  <TableHead className="text-right">إدارة الموظفين</TableHead>
                  <TableHead className="text-right">الموافقة على الإجازات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium">مدير نظام</TableCell>
                  <TableCell><UserCheck className="w-4 h-4 text-emerald-500" /></TableCell>
                  <TableCell><UserCheck className="w-4 h-4 text-emerald-500" /></TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">مدير قسم</TableCell>
                  <TableCell className="text-muted-foreground">-</TableCell>
                  <TableCell><UserCheck className="w-4 h-4 text-emerald-500" /></TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium">موظف</TableCell>
                  <TableCell className="text-muted-foreground">-</TableCell>
                  <TableCell className="text-muted-foreground">-</TableCell>
                </TableRow>
              </TableBody>
            </Table>
            
            <Dialog open={permissionsOpen} onOpenChange={setPermissionsOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="w-full mt-4">تعديل مصفوفة الصلاحيات</Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px] text-right" dir="rtl">
                <DialogHeader>
                  <DialogTitle className="text-right">تعديل الأذونات</DialogTitle>
                  <DialogDescription className="text-right">قم بتعديل صلاحيات الوصول لكل دور وظيفي.</DialogDescription>
                </DialogHeader>
                <div className="space-y-6 py-4">
                  {["مدير نظام", "مدير قسم", "موظف"].map((role) => (
                    <div key={role} className="space-y-3 p-4 rounded-xl border bg-muted/30">
                      <p className="font-bold text-primary">{role}</p>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label>إدارة الموظفين</Label>
                          <Switch defaultChecked={role === "مدير نظام"} />
                        </div>
                        <div className="flex items-center justify-between">
                          <Label>الموافقة على الإجازات</Label>
                          <Switch defaultChecked={role !== "موظف"} />
                        </div>
                        <div className="flex items-center justify-between">
                          <Label>إعدادات النظام</Label>
                          <Switch defaultChecked={role === "مدير نظام"} />
                        </div>
                      </div>
                    </div>
                  ))}
                  <Button className="w-full" onClick={savePermissions}>حفظ التغييرات</Button>
                </div>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card className="shadow-lg border-none bg-white/80 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center gap-4 space-y-0">
            <div className="p-2 bg-amber-500/10 rounded-lg text-amber-600">
              <Shield className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <CardTitle>الأمان والوصول</CardTitle>
              <CardDescription>إدارة الجلسات والأذونات</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between py-2">
              <Label>فرض التحقق الثنائي</Label>
              <Switch />
            </div>
            <div className="flex items-center justify-between py-2">
              <Label>تسجيل نشاط المستخدمين</Label>
              <Switch defaultChecked />
            </div>
            <Button variant="outline" className="w-full">تحديث سياسة الأمان</Button>
          </CardContent>
        </Card>

        {/* Maintenance Tools */}
        <Card className="shadow-lg border-none bg-red-50/50 backdrop-blur-sm lg:col-span-2 border border-red-100">
          <CardHeader className="flex flex-row items-center gap-4 space-y-0">
            <div className="p-2 bg-red-500/10 rounded-lg text-red-600">
              <Database className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <CardTitle className="text-red-600">أدوات الصيانة</CardTitle>
              <CardDescription>إجراءات قاعدة البيانات وإدارة النظام</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl border border-red-100 bg-white space-y-3">
                <p className="font-semibold text-sm">قاعدة البيانات</p>
                <p className="text-xs text-muted-foreground">تحسين الأداء وتنظيف البيانات المؤقتة.</p>
                <Button variant="destructive" size="sm" className="w-full" onClick={() => handleMaintenance("تنظيف قاعدة البيانات")}>تنظيف الآن</Button>
              </div>
              <div className="p-4 rounded-xl border border-red-100 bg-white space-y-3">
                <p className="font-semibold text-sm">النسخ الاحتياطي</p>
                <p className="text-xs text-muted-foreground">إنشاء نسخة احتياطية كاملة من البيانات.</p>
                <Button variant="outline" size="sm" className="w-full" onClick={() => handleMaintenance("نسخ احتياطي")}>بدء النسخ</Button>
              </div>
              <div className="p-4 rounded-xl border border-red-100 bg-white space-y-3">
                <p className="font-semibold text-sm">سجلات النظام</p>
                <p className="text-xs text-muted-foreground">مسح سجلات الأخطاء القديمة (أكبر من 30 يوم).</p>
                <Button variant="outline" size="sm" className="w-full" onClick={() => handleMaintenance("مسح السجلات")}>مسح السجلات</Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
