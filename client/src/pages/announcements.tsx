import { Layout } from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Announcement, Employee, Department } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Megaphone, Plus, Loader2, Trash2, Bell, Clock, Users, Building2 } from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertAnnouncementSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";

export default function AnnouncementsPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  const { data: employees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: departments } = useQuery<Department[]>({
    queryKey: ["/api/departments"],
  });

  const employee = employees?.find(e => e.userId === user?.id);

  const { data: announcements, isLoading } = useQuery<Announcement[]>({
    queryKey: ["/api/announcements"],
  });

  const form = useForm({
    resolver: zodResolver(insertAnnouncementSchema),
    defaultValues: {
      title: "",
      content: "",
      priority: "normal",
      isActive: true,
      authorId: 0,
      targetType: "all",
      targetId: null as number | null
    },
  });

  const targetType = form.watch("targetType");

  const mutation = useMutation({
    mutationFn: async (values: any) => {
      return apiRequest("POST", "/api/announcements", { ...values, authorId: employee?.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/announcements"] });
      setOpen(false);
      form.reset();
      toast({ title: "تم نشر الإعلان بنجاح" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/announcements/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/announcements"] });
      toast({ title: "تم حذف الإعلان" });
    },
  });

  // Filter announcements for current user
  const filteredAnnouncements = announcements?.filter(ann => {
    if (employee?.role === 'admin') return true;
    if (ann.targetType === 'all') return true;
    if (ann.targetType === 'department' && ann.targetId === employee?.departmentId) return true;
    return false;
  });

  return (
    <Layout>
      <div className="flex flex-row-reverse items-center justify-between mb-8">
        <div className="text-right">
          <h1 className="text-3xl font-bold font-display tracking-tight text-foreground">الإعلانات الداخلية</h1>
          <p className="text-muted-foreground">تواصل مع فريقك وابقهم على اطلاع بآخر الأخبار.</p>
        </div>
        
        {(employee?.role === 'admin' || employee?.role === 'manager') && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 h-11 px-6">
                <Plus className="w-5 h-5" />
                نشر إعلان جديد
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[550px]" dir="rtl">
              <DialogHeader>
                <DialogTitle className="text-right text-2xl font-bold">إنشاء إعلان جديد</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit((v) => mutation.mutate(v))} className="space-y-5 py-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem className="text-right">
                        <FormLabel>العنوان</FormLabel>
                        <FormControl>
                          <Input placeholder="مثال: موعد اجتماع الفريق القادم" className="h-11" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="priority"
                      render={({ field }) => (
                        <FormItem className="text-right">
                          <FormLabel>الأولوية</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-11">
                                <SelectValue placeholder="اختر الأولوية" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="normal">عادي</SelectItem>
                              <SelectItem value="high">هام</SelectItem>
                              <SelectItem value="urgent">عاجل</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="targetType"
                      render={({ field }) => (
                        <FormItem className="text-right">
                          <FormLabel>الجمهور المستهدف</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-11">
                                <SelectValue placeholder="اختر الجمهور" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="all">الكل</SelectItem>
                              <SelectItem value="department">قسم محدد</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />
                  </div>

                  {targetType === 'department' && (
                    <FormField
                      control={form.control}
                      name="targetId"
                      render={({ field }) => (
                        <FormItem className="text-right">
                          <FormLabel>اختر القسم</FormLabel>
                          <Select onValueChange={(v) => field.onChange(parseInt(v))} defaultValue={field.value?.toString()}>
                            <FormControl>
                              <SelectTrigger className="h-11">
                                <SelectValue placeholder="اختر القسم المستهدف" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {departments?.map(dept => (
                                <SelectItem key={dept.id} value={dept.id.toString()}>{dept.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    />
                  )}

                  <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                      <FormItem className="text-right">
                        <FormLabel>المحتوى</FormLabel>
                        <FormControl>
                          <Textarea placeholder="اكتب تفاصيل الإعلان هنا بوضوح..." className="min-h-[120px] resize-none py-3" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button type="submit" className="w-full h-12 text-lg font-semibold mt-4" disabled={mutation.isPending}>
                    {mutation.isPending && <Loader2 className="w-5 h-5 animate-spin ml-2" />}
                    نشر الإعلان الآن
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {filteredAnnouncements?.map(announcement => {
            const author = employees?.find(e => e.id === announcement.authorId);
            const targetDept = announcement.targetType === 'department' ? departments?.find(d => d.id === announcement.targetId) : null;
            
            return (
              <Card key={announcement.id} className={cn(
                "border-none shadow-md overflow-hidden transition-all hover:shadow-lg",
                announcement.priority === 'urgent' ? "bg-red-50/50 border-r-4 border-r-red-500" : 
                announcement.priority === 'high' ? "bg-amber-50/50 border-r-4 border-r-amber-500" : "bg-white/80"
              )}>
                <CardHeader className="flex flex-row-reverse items-center justify-between pb-2">
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <CardTitle className="text-xl font-bold">{announcement.title}</CardTitle>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1 justify-end">
                        <span>بواسطة: {author ? `${author.firstName} ${author.lastName}` : "مدير النظام"}</span>
                        <span className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                        <Clock className="w-3 h-3" />
                        {format(new Date(announcement.createdAt), "d MMMM yyyy, hh:mm a", { locale: ar })}
                      </div>
                    </div>
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm",
                      announcement.priority === 'urgent' ? "bg-red-100 text-red-600" : 
                      announcement.priority === 'high' ? "bg-amber-100 text-amber-600" : "bg-blue-100 text-blue-600"
                    )}>
                      <Megaphone className="w-6 h-6" />
                    </div>
                  </div>
                  {(employee?.role === 'admin' || employee?.id === announcement.authorId) && (
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={() => deleteMutation.mutate(announcement.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </CardHeader>
                <CardContent className="text-right pt-4">
                  <p className="whitespace-pre-wrap leading-relaxed text-foreground/80 text-lg">{announcement.content}</p>
                  <div className="mt-6 pt-4 border-t flex items-center justify-between flex-row-reverse">
                    <div className="flex gap-2">
                      <Badge variant={
                        announcement.priority === 'urgent' ? 'destructive' : 
                        announcement.priority === 'high' ? 'warning' : 'outline'
                      }>
                        {announcement.priority === 'urgent' ? 'عاجل جداً' : 
                         announcement.priority === 'high' ? 'إعلان هام' : 'إعلان عادي'}
                      </Badge>
                      
                      <Badge variant="secondary" className="flex gap-1 items-center">
                        {announcement.targetType === 'all' ? (
                          <>
                            <Users className="w-3 h-3" />
                            الجميع
                          </>
                        ) : (
                          <>
                            <Building2 className="w-3 h-3" />
                            {targetDept?.name || "قسم محدد"}
                          </>
                        )}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          {filteredAnnouncements?.length === 0 && (
            <div className="text-center py-24 bg-secondary/20 rounded-3xl border-2 border-dashed border-border/50">
              <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
              <p className="text-muted-foreground text-lg font-medium">لا توجد إعلانات نشطة موجهة لك حالياً.</p>
            </div>
          )}
        </div>
      )}
    </Layout>
  );
}
