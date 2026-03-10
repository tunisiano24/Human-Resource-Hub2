import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useEmployees } from "@/hooks/use-employees";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  Building2,
  CalendarRange,
  LogOut,
  Menu,
  Settings,
  Award,
  Megaphone,
  FileText,
  Check,
  History,
  Banknote,
  Repeat2,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useState } from "react";

const navItems = [
  { label: "لوحة التحكم", href: "/", icon: LayoutDashboard },
  { label: "الموظفون", href: "/employees", icon: Users },
  { label: "الإعلانات", href: "/announcements", icon: Megaphone },
  { label: "الحضور والانصراف", href: "/attendance", icon: Clock },
  { label: "تقييم الأداء", href: "/performance", icon: Award },
  { label: "الإجازات", href: "/leaves", icon: CalendarRange },
  { label: "العطل الجارية", href: "/current-leaves", icon: Clock },
  { label: "الموافقة على الإجازات", href: "/leave-approval", icon: Check, isAdmin: true },
  { label: "سجل العطل", href: "/leave-history", icon: FileText },
  { label: "المستخدمين", href: "/users", icon: Users, isAdmin: true },
  { label: "سجل النشاطات", href: "/activity-logs", icon: History, isAdmin: true },
  { label: "المنح الاجتماعية", href: "/social-grants", icon: Banknote, isAdmin: true },
  { label: "كشف المنح الجملي", href: "/social-grants-report", icon: FileText, isAdmin: true },
  { label: "إعدادات الورديات", href: "/shifts", icon: Settings, isAdmin: true },
  { label: "جدولة الورديات", href: "/schedules", icon: Clock, isAdmin: true },
  { label: "تبديل الورديات", href: "/shift-swaps", icon: Repeat2 },
  { label: "الإعدادات", href: "/settings", icon: Award },
];

export function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { data: employees } = useEmployees();
  const [open, setOpen] = useState(false);

  const currentUserEmployee = employees?.find(e => e.userId === user?.id);
  const isAdmin = user?.role === 'admin' || currentUserEmployee?.role === 'admin';

  const NavContent = () => (
    <div className="flex flex-col h-full bg-card/50 backdrop-blur-xl text-right">
      <div className="p-6 border-b border-border/10">
        <div className="flex items-center gap-3 justify-end flex-row">
          <span className="font-display font-bold text-xl tracking-tight">NexHR</span>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/20">
            <span className="font-bold text-white">HR</span>
          </div>
        </div>
      </div>

      <div className="flex-1 py-6 px-4 space-y-1">
        {navItems.filter(item => !item.isAdmin || isAdmin).map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <div
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 cursor-pointer group flex-row",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/25 font-semibold"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                )}
              >
                <span className="flex-1 text-right">{item.label}</span>
                <item.icon className={cn("w-5 h-5", isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-primary transition-colors")} />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-border/10">
        <div className="bg-secondary/30 rounded-2xl p-4 flex items-center gap-3 mb-3 justify-end flex-row">
          <div className="flex-1 min-w-0 text-right">
            <p className="text-sm font-semibold truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {user?.email}
            </p>
          </div>
          <Avatar className="h-10 w-10 border-2 border-background shadow-sm">
            <AvatarImage src={user?.profileImageUrl} />
            <AvatarFallback className="bg-primary/10 text-primary">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start flex-row text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          onClick={() => logout()}
        >
          <span className="flex-1 text-right">تسجيل الخروج</span>
          <LogOut className="w-4 h-4 mr-2" />
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Trigger */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="lg:hidden fixed top-4 right-4 z-50">
            <Menu className="w-6 h-6" />
          </Button>
        </SheetTrigger>
        <SheetContent side="right" className="p-0 w-80 border-l-0">
          <NavContent />
        </SheetContent>
      </Sheet>

      {/* Desktop Sidebar */}
      <div className="hidden lg:flex flex-col w-72 fixed inset-y-0 right-0 border-l border-border/50 bg-background/50 backdrop-blur-xl z-30">
        <NavContent />
      </div>
    </>
  );
}
