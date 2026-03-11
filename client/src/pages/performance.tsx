import { Layout } from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Employee, PerformanceReview } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Star, FileText, Plus, Loader2, Calendar } from "lucide-react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl,FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPerformanceReviewSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

export default function PerformancePage() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const { data: employees } = useQuery<Employee[]>({
    queryKey: ["/api/employees"],
  });

  const { data: reviews, isLoading } = useQuery<PerformanceReview[]>({
    queryKey: ["/api/performance"],
  });

  const { data: authUser } = useQuery<any>({ queryKey: ["/api/auth/user"] });
  const currentEmployee = employees?.find(e => e.userId === authUser?.id);

  const form = useForm({
    resolver: zodResolver(insertPerformanceReviewSchema),
    defaultValues: {
      employeeId: 0,
      reviewerId: 0,
      reviewDate: new Date(),
      rating: 3,
      feedback: "",
      goals: "",
      periodStart: new Date(),
      periodEnd: new Date(),
      status: "submitted"
    },
  });

  const mutation = useMutation({
    mutationFn: async (values: any) => {
      return apiRequest("POST", "/api/performance", values);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/performance"] });
      setOpen(false);
      form.reset();
      toast({ title: "تم إضافة التقييم بنجاح" });
    },
    onError: (err: any) => {
      toast({ title: "خطأ في الحفظ", description: err.message || "فشل في حفظ التقييم", variant: "destructive" });
    },
  });

  return (
    <Layout>
      <div className="flex flex-row-reverse items-center justify-between mb-8">
        <div className="text-right">
          <h1 className="text-3xl font-bold font-display tracking-tight text-foreground">تقييم الأداء</h1>
          <p className="text-muted-foreground">إدارة ومتابعة تقييمات الموظفين السنوية والدورية.</p>
        </div>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              إضافة تقييم جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]" dir="rtl">
            <DialogHeader>
              <DialogTitle className="text-right">نموذج تقييم جديد</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(
                (v) => {
                  if (!v.employeeId || v.employeeId === 0) {
                    toast({ title: "خطأ", description: "يرجى اختيار الموظف المُقيَّم", variant: "destructive" });
                    return;
                  }
                  if (!v.reviewerId || v.reviewerId === 0) {
                    toast({ title: "خطأ", description: "يرجى اختيار الموظف المُقيِّم", variant: "destructive" });
                    return;
                  }
                  mutation.mutate({ ...v, reviewDate: new Date() });
                },
                (errors) => {
                  const firstError = Object.values(errors)[0];
                  const msg = firstError?.message as string || "يرجى التحقق من البيانات المُدخلة";
                  toast({ title: "خطأ في التحقق", description: msg, variant: "destructive" });
                }
              )} className="space-y-4">
                <FormField
                  control={form.control}
                  name="employeeId"
                  render={({ field }) => (
                    <FormItem className="text-right">
                      <FormLabel>الموظف المُقيَّم</FormLabel>
                      <Select
                        value={field.value && field.value !== 0 ? field.value.toString() : ""}
                        onValueChange={(v) => field.onChange(parseInt(v))}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر الموظف" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {employees?.map(e => (
                            <SelectItem key={e.id} value={e.id.toString()}>
                              {e.firstName} {e.lastName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="reviewerId"
                  render={({ field }) => (
                    <FormItem className="text-right">
                      <FormLabel>الموظف المُقيِّم</FormLabel>
                      <Select
                        value={field.value && field.value !== 0 ? field.value.toString() : ""}
                        onValueChange={(v) => field.onChange(parseInt(v))}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر المُقيِّم" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {employees?.map(e => (
                            <SelectItem key={e.id} value={e.id.toString()}>
                              {e.firstName} {e.lastName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="periodStart"
                    render={({ field }) => (
                      <FormItem className="text-right">
                        <FormLabel>بداية الفترة</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} value={field.value instanceof Date ? field.value.toISOString().split('T')[0] : field.value} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="periodEnd"
                    render={({ field }) => (
                      <FormItem className="text-right">
                        <FormLabel>نهاية الفترة</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} value={field.value instanceof Date ? field.value.toISOString().split('T')[0] : field.value} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="rating"
                  render={({ field }) => (
                    <FormItem className="text-right">
                      <FormLabel>التقييم (1-5)</FormLabel>
                      <Select
                        value={field.value?.toString()}
                        onValueChange={(v) => field.onChange(parseInt(v))}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="اختر التقييم" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="1">1 - ضعيف</SelectItem>
                          <SelectItem value="2">2 - مقبول</SelectItem>
                          <SelectItem value="3">3 - جيد</SelectItem>
                          <SelectItem value="4">4 - جيد جداً</SelectItem>
                          <SelectItem value="5">5 - ممتاز</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="feedback"
                  render={({ field }) => (
                    <FormItem className="text-right">
                      <FormLabel>الملاحظات</FormLabel>
                      <FormControl>
                        <Textarea placeholder="اكتب ملاحظاتك هنا..." {...field} value={field.value ?? ""} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="goals"
                  render={({ field }) => (
                    <FormItem className="text-right">
                      <FormLabel>الأهداف المستقبلية</FormLabel>
                      <FormControl>
                        <Textarea placeholder="اكتب الأهداف هنا..." {...field} value={field.value ?? ""} />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full" disabled={mutation.isPending}>
                  {mutation.isPending && <Loader2 className="w-4 h-4 animate-spin ml-2" />}
                  حفظ التقييم
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews?.map(review => {
            const employee = employees?.find(e => e.id === review.employeeId);
            return (
              <Card key={review.id} className="hover-elevate">
                <CardHeader className="flex flex-row-reverse items-start justify-between pb-2">
                  <div className="text-right">
                    <CardTitle className="text-lg">{employee?.firstName} {employee?.lastName}</CardTitle>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                      <Calendar className="w-3 h-3" />
                      {format(new Date(review.reviewDate), "d MMM yyyy", { locale: ar })}
                    </div>
                  </div>
                  <div className="flex items-center bg-primary/10 text-primary px-2 py-1 rounded-md">
                    <Star className="w-4 h-4 fill-current ml-1" />
                    <span className="font-bold">{review.rating}</span>
                  </div>
                </CardHeader>
                <CardContent className="text-right space-y-4">
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground mb-1">الملاحظات</p>
                    <p className="text-sm line-clamp-3">{review.feedback}</p>
                  </div>
                  <div className="flex flex-row-reverse items-center justify-between text-xs text-muted-foreground pt-4 border-t">
                    <Badge variant="outline">{review.status === 'submitted' ? 'مكتمل' : 'مسودة'}</Badge>
                    <span>الفترة: {format(new Date(review.periodStart), "MMM yyyy", { locale: ar })} - {format(new Date(review.periodEnd), "MMM yyyy", { locale: ar })}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </Layout>
  );
}
