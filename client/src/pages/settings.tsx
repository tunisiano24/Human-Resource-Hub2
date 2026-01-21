import { Layout } from "@/components/layout/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Settings, Shield, Database, Bell, Globe } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function SettingsPage() {
  const { toast } = useToast();

  const handleMaintenance = (action: string) => {
    toast({
      title: "عملية صيانة",
      description: `تم بدء عملية: ${action}`,
    });
  };

  return (
    <Layout>
      <div className="flex flex-col gap-1 text-right">
        <h1 className="text-3xl font-bold font-display tracking-tight text-foreground">الإعدادات والصيانة</h1>
        <p className="text-muted-foreground">إدارة إعدادات النظام وعمليات الصيانة الدورية.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-right" dir="rtl">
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

        <Card className="shadow-lg border-none bg-red-50/50 backdrop-blur-sm md:col-span-2 border border-red-100">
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
