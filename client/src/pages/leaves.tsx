import { useState } from "react";
import { useLeaves, useCreateLeave, useUpdateLeave } from "@/hooks/use-leaves";
import { useEmployees } from "@/hooks/use-employees";
import { Layout } from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Loader2, Plus, CheckCircle, XCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertLeaveSchema } from "@shared/schema";
import { z } from "zod";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

export default function Leaves() {
  const { data: leaves, isLoading } = useLeaves();
  const { data: employees } = useEmployees();
  const updateLeave = useUpdateLeave();
  const { toast } = useToast();

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await updateLeave.mutateAsync({ id, status });
      toast({ title: "Success", description: `Leave request ${status}` });
    } catch (error) {
      toast({ title: "Error", description: "Failed to update status", variant: "destructive" });
    }
  };

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display">Leave Requests</h1>
          <p className="text-muted-foreground">Manage time off requests.</p>
        </div>
        <LeaveRequestDialog />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-border/50 overflow-hidden">
        {isLoading ? (
          <div className="p-12 flex justify-center"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Employee</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leaves?.map((leave) => {
                const employee = employees?.find(e => e.id === leave.employeeId);
                return (
                  <TableRow key={leave.id} className="hover:bg-muted/30">
                    <TableCell>
                      <div className="font-medium">{employee?.firstName} {employee?.lastName}</div>
                      <div className="text-xs text-muted-foreground">{employee?.jobTitle}</div>
                    </TableCell>
                    <TableCell className="capitalize">{leave.type}</TableCell>
                    <TableCell>
                      <div className="flex flex-col text-sm">
                        <span>{format(new Date(leave.startDate), "MMM d")} - {format(new Date(leave.endDate), "MMM d, yyyy")}</span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs truncate text-muted-foreground">{leave.reason}</TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline" 
                        className={
                          leave.status === 'approved' ? "bg-emerald-100 text-emerald-700 border-emerald-200" :
                          leave.status === 'rejected' ? "bg-red-100 text-red-700 border-red-200" :
                          "bg-amber-100 text-amber-700 border-amber-200"
                        }
                      >
                        {leave.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {leave.status === 'pending' && (
                        <div className="flex justify-end gap-2">
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                            onClick={() => handleStatusChange(leave.id, "approved")}
                            disabled={updateLeave.isPending}
                          >
                            <CheckCircle className="w-4 h-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost" 
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleStatusChange(leave.id, "rejected")}
                            disabled={updateLeave.isPending}
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
              {leaves?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    No leave requests found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </div>
    </Layout>
  );
}

function LeaveRequestDialog() {
  const [open, setOpen] = useState(false);
  const { data: employees } = useEmployees();
  const createLeave = useCreateLeave();
  const { toast } = useToast();

  const formSchema = insertLeaveSchema.extend({
    employeeId: z.coerce.number(),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: "vacation",
      reason: "",
      status: "pending",
    },
  });

  const onSubmit = async (data: z.infer<typeof formSchema>) => {
    try {
      await createLeave.mutateAsync(data);
      toast({ title: "Success", description: "Leave request submitted successfully" });
      setOpen(false);
      form.reset();
    } catch (error) {
      toast({ title: "Error", description: "Failed to submit request", variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="shadow-lg shadow-primary/25">
          <Plus className="w-4 h-4 mr-2" />
          New Request
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>New Leave Request</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="employee">Employee</Label>
            <Select 
              onValueChange={(val) => form.setValue("employeeId", parseInt(val))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select employee" />
              </SelectTrigger>
              <SelectContent>
                {employees?.map((emp) => (
                  <SelectItem key={emp.id} value={emp.id.toString()}>
                    {emp.firstName} {emp.lastName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.employeeId && <p className="text-xs text-destructive">Employee is required</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Leave Type</Label>
            <Select 
              onValueChange={(val) => form.setValue("type", val)}
              defaultValue="vacation"
            >
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="vacation">Vacation</SelectItem>
                <SelectItem value="sick">Sick Leave</SelectItem>
                <SelectItem value="personal">Personal</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">From</Label>
              <Input type="date" {...form.register("startDate")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">To</Label>
              <Input type="date" {...form.register("endDate")} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Reason</Label>
            <Textarea {...form.register("reason")} placeholder="Please briefly explain the reason for this leave request." />
            {form.formState.errors.reason && <p className="text-xs text-destructive">{form.formState.errors.reason.message}</p>}
          </div>

          <div className="flex justify-end pt-4">
            <Button type="submit" disabled={createLeave.isPending}>
              {createLeave.isPending ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : null}
              Submit Request
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
