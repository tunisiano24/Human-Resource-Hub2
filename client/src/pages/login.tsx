import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { Building2, ArrowRight } from "lucide-react";

export default function Login() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return null; // Or a loading spinner
  }

  if (user) {
    return <Redirect to="/" />;
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex flex-col justify-between bg-primary p-12 text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-10 mix-blend-overlay" />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/50 to-primary" />
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-12">
            <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
              <Building2 className="w-8 h-8" />
            </div>
            <span className="font-display font-bold text-2xl tracking-tight">NexHR</span>
          </div>
          
          <h1 className="font-display font-bold text-6xl leading-tight mb-6">
            Manage your workforce with elegance.
          </h1>
          <p className="text-primary-foreground/80 text-xl max-w-md">
            The all-in-one platform for modern HR management. Streamline operations, empower employees, and drive growth.
          </p>
        </div>

        <div className="relative z-10 text-sm opacity-60">
          © 2024 NexHR Inc. All rights reserved.
        </div>
      </div>

      {/* Right Panel - Login */}
      <div className="flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <h2 className="font-display font-bold text-3xl tracking-tight text-foreground">Welcome back</h2>
            <p className="mt-2 text-muted-foreground">Sign in to your dashboard to continue.</p>
          </div>

          <div className="bg-card p-8 rounded-2xl shadow-xl shadow-black/5 border border-border/50">
            <Button 
              className="w-full h-12 text-lg font-medium shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all" 
              onClick={() => window.location.href = "/api/login"}
            >
              Sign In with Replit
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
            
            <p className="mt-6 text-center text-xs text-muted-foreground">
              By signing in, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
