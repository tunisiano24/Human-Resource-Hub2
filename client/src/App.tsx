import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Employees from "@/pages/employees";
import Attendance from "@/pages/attendance";
import Performance from "@/pages/performance";
import Announcements from "@/pages/announcements";
import Leaves from "@/pages/leaves";
import CurrentLeaves from "@/pages/current-leaves";
import LeaveHistory from "@/pages/leave-history";
import LeaveApproval from "@/pages/leave-approval";
import SettingsPage from "@/pages/settings";
import UsersPage from "@/pages/users";
import ActivityLogsPage from "@/pages/activity-logs";
import SocialGrants from "@/pages/social-grants";
import SocialGrantsReport from "@/pages/social-grants-report";
import Shifts from "@/pages/shifts";
import Schedules from "@/pages/schedules";
import ShiftSwaps from "@/pages/shift-swaps";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      
      {/* Protected Routes */}
      <Route path="/">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/employees">
        <ProtectedRoute component={Employees} />
      </Route>
      <Route path="/attendance">
        <ProtectedRoute component={Attendance} />
      </Route>
      <Route path="/performance">
        <ProtectedRoute component={Performance} />
      </Route>
      <Route path="/announcements">
        <ProtectedRoute component={Announcements} />
      </Route>
      <Route path="/leaves">
        <ProtectedRoute component={Leaves} />
      </Route>
      <Route path="/current-leaves">
        <ProtectedRoute component={CurrentLeaves} />
      </Route>
      <Route path="/leave-approval">
        <ProtectedRoute component={LeaveApproval} />
      </Route>
      <Route path="/leave-history">
        <ProtectedRoute component={LeaveHistory} />
      </Route>
      <Route path="/settings">
        <ProtectedRoute component={SettingsPage} />
      </Route>
      <Route path="/users">
        <ProtectedRoute component={UsersPage} />
      </Route>
      <Route path="/activity-logs">
        <ProtectedRoute component={ActivityLogsPage} />
      </Route>
      <Route path="/social-grants">
        <ProtectedRoute component={SocialGrants} />
      </Route>
      <Route path="/social-grants-report">
        <ProtectedRoute component={SocialGrantsReport} />
      </Route>
      <Route path="/shifts">
        <ProtectedRoute component={Shifts} />
      </Route>
      <Route path="/schedules">
        <ProtectedRoute component={Schedules} />
      </Route>
      <Route path="/shift-swaps">
        <ProtectedRoute component={ShiftSwaps} />
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
