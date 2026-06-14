import { useAuth } from "@/hooks/useAuth";
import type { Role } from "@/types";
import { useNavigate } from "@tanstack/react-router";
import { ShieldX } from "lucide-react";
import { type ReactNode, useEffect } from "react";

interface AuthGuardProps {
  children: ReactNode;
  requiredRole?: Role;
}

export function AuthGuard({ children, requiredRole }: AuthGuardProps) {
  const { isAuthenticated, isLoading, role } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate({ to: "/auth/login" });
    }
  }, [isLoading, isAuthenticated, navigate]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-5 animate-scale-in">
          {/* Branded logo mark */}
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary/15 to-accent/10 border border-primary/20 flex items-center justify-center shadow-elevated">
              <span className="text-2xl font-display font-extrabold text-primary">
                K
              </span>
            </div>
            <div className="absolute -inset-1 rounded-2xl bg-primary/5 animate-ping [animation-duration:2s]" />
          </div>
          <div className="flex flex-col items-center gap-3">
            <div className="flex gap-1.5">
              <span className="w-2 h-2 rounded-full bg-primary animate-bounce [animation-delay:0ms]" />
              <span className="w-2 h-2 rounded-full bg-primary/70 animate-bounce [animation-delay:120ms]" />
              <span className="w-2 h-2 rounded-full bg-primary/40 animate-bounce [animation-delay:240ms]" />
            </div>
            <p className="text-sm font-medium text-muted-foreground tracking-wide">
              Loading Koovix-Vendor…
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  if (requiredRole && role !== requiredRole) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="flex flex-col items-center gap-6 text-center p-8 max-w-sm animate-slide-up">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-destructive/10 to-destructive/5 border border-destructive/20 flex items-center justify-center shadow-elevated">
            <ShieldX className="w-8 h-8 text-destructive" strokeWidth={1.5} />
          </div>
          <div>
            <h2 className="text-xl font-display font-bold text-foreground">
              Access Denied
            </h2>
            <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
              You need the{" "}
              <span className="font-semibold text-foreground px-2 py-0.5 rounded-md bg-muted border border-border/40">
                {requiredRole}
              </span>{" "}
              role to access this page.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
