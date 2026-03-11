import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Layout } from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, UserPlus, Pencil, Trash2, Shield, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type User as UserType } from "@shared/models/auth";

export default function UsersPage() {
  const { toast } = useToast();
  const { data: users, isLoading } = useQuery<UserType[]>({
    queryKey: ["/api/users"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/users/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({ title: "تم الحذف", description: "تم حذف المستخدم بنجاح" });
    },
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
        <div className="flex justify-between items-center flex-row-reverse">
          <div>
            <h1 className="text-3xl font-bold font-display">إدارة المستخدمين</h1>
            <p className="text-muted-foreground">التحكم في حسابات الوصول والصلاحيات</p>
          </div>
          <UserDialog />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 justify-end">
              <Shield className="w-5 h-5 text-primary" />
              قائمة المستخدمين
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">المستخدم</TableHead>
                  <TableHead className="text-right">البريد الإلكتروني</TableHead>
                  <TableHead className="text-right">الدور</TableHead>
                  <TableHead className="text-right">تاريخ الإنشاء</TableHead>
                  <TableHead className="text-left">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users?.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2 justify-end">
                        <span>{user.firstName} {user.lastName}</span>
                        <User className="w-4 h-4 text-muted-foreground" />
                      </div>
                    </TableCell>
                    <TableCell className="text-right">{user.email}</TableCell>
                    <TableCell className="text-right">
                      <Badge variant={user.role === 'admin' ? "default" : "secondary"}>
                        {user.role === 'admin' ? "مدير نظام" : "موظف"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString('ar-TN') : "---"}
                    </TableCell>
                    <TableCell className="text-left">
                      <div className="flex items-center gap-2">
                        <UserDialog user={user} />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:bg-destructive/10"
                          onClick={() => {
                            if (confirm("هل أنت متأكد من حذف هذا المستخدم؟")) {
                              deleteMutation.mutate(user.id);
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

function UserDialog({ user }: { user?: UserType }) {
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState(user?.role || "employee");
  const { toast } = useToast();
  
  const mutation = useMutation({
    mutationFn: async (data: any) => {
      const method = user ? "PATCH" : "POST";
      const url = user ? `/api/users/${user.id}` : "/api/users";
      return await apiRequest(method, url, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({ 
        title: user ? "تم التحديث" : "تمت الإضافة", 
        description: `تم ${user ? "تحديث" : "إضافة"} المستخدم بنجاح` 
      });
      setOpen(false);
    },
    onError: (err: any) => {
      toast({ title: "خطأ", description: err.message || "فشلت العملية", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data: any = Object.fromEntries(formData.entries());
    data.role = role;
    mutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {user ? (
          <Button variant="ghost" size="icon">
            <Pencil className="w-4 h-4" />
          </Button>
        ) : (
          <Button className="gap-2">
            <UserPlus className="w-4 h-4" />
            إضافة مستخدم
          </Button>
        )}
      </DialogTrigger>
      <DialogContent dir="rtl" className="text-right">
        <DialogHeader>
          <DialogTitle>{user ? "تعديل مستخدم" : "إضافة مستخدم جديد"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>الاسم الأول</Label>
              <Input name="firstName" defaultValue={user?.firstName || ""} required className="text-right" />
            </div>
            <div className="space-y-2">
              <Label>اللقب</Label>
              <Input name="lastName" defaultValue={user?.lastName || ""} className="text-right" />
            </div>
          </div>
          <div className="space-y-2">
            <Label>البريد الإلكتروني</Label>
            <Input name="email" type="email" defaultValue={user?.email || ""} required className="text-right" />
          </div>
          {!user && (
            <div className="space-y-2">
              <Label>كلمة المرور</Label>
              <Input name="password" type="password" required className="text-right" placeholder="أدخل كلمة مرور للمستخدم" />
            </div>
          )}
          {user && (
            <div className="space-y-2">
              <Label>كلمة المرور الجديدة (اتركها فارغة إن لم تغيرها)</Label>
              <Input name="password" type="password" className="text-right" placeholder="اتركها فارغة لعدم التغيير" />
            </div>
          )}
          <div className="space-y-2">
            <Label>الدور</Label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="employee">موظف</SelectItem>
                <SelectItem value="admin">مدير نظام</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full" disabled={mutation.isPending}>
            {mutation.isPending && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
            {user ? "حفظ التغييرات" : "إضافة مستخدم"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
