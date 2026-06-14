import type { AuthUser, Role } from "@/types";
import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "koovix_auth";

const DEMO_USERS: Record<Role, AuthUser> = {
  Vendor: {
    userId: "vendor-001",
    role: "Vendor",
    fullName: "Amina Okafor",
    phone: "+2348012345678",
    isAuthenticated: true,
  },
  FieldAgent: {
    userId: "agent-001",
    role: "FieldAgent",
    fullName: "Emeka Nwosu",
    phone: "+2348098765432",
    isAuthenticated: true,
  },
  Admin: {
    userId: "admin-001",
    role: "Admin",
    fullName: "Fatima Al-Hassan",
    phone: "+2348055551234",
    isAuthenticated: true,
  },
};

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as AuthUser;
        if (parsed.isAuthenticated) {
          setUser(parsed);
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback((phone: string, _pin: string): boolean => {
    // Mock: any 4-6 digit PIN works, accept known demo phones
    const demoUser =
      Object.values(DEMO_USERS).find((u) => u.phone === phone) ??
      DEMO_USERS.Vendor;
    const authUser: AuthUser = { ...demoUser, phone, isAuthenticated: true };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(authUser));
    setUser(authUser);
    return true;
  }, []);

  const loginAsDemo = useCallback((role: Role) => {
    const authUser = DEMO_USERS[role];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(authUser));
    setUser(authUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  const setRole = useCallback(
    (role: Role) => {
      if (!user) return;
      const updated = { ...user, role };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setUser(updated);
    },
    [user],
  );

  return {
    user,
    isLoading,
    isAuthenticated: !!user?.isAuthenticated,
    role: user?.role ?? null,
    fullName: user?.fullName ?? "",
    login,
    loginAsDemo,
    logout,
    setRole,
  };
}
