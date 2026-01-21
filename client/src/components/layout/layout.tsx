import { Sidebar } from "./sidebar";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    // Should be handled by protected route check, but valid fallback
    return null;
  }

  return (
    <div className="min-h-screen bg-background font-sans" dir="rtl">
      <Sidebar />
      <main className="lg:pr-72 min-h-screen transition-all duration-300">
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 text-right">
          {children}
        </div>
      </main>
    </div>
  );
}
