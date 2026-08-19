"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AdminUser, LoginPayload } from "@/types/auth";
import { authService } from "@/services/authService";
import { toast } from "sonner";

interface AuthContextType {
  user: AdminUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
  refetchUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const router = useRouter();
  const pathname = usePathname();

  const isPublicRoute = pathname === "/login";

  const fetchProfile = useCallback(async () => {
    try {
      const response = await authService.getMe();
      if (response.success && response.data) {
        setUser(response.data);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  useEffect(() => {
    if (!isLoading) {
      if (!user && !isPublicRoute) {
        router.replace("/login");
      } else if (user && isPublicRoute) {
        router.replace("/dashboard");
      }
    }
  }, [user, isLoading, isPublicRoute, router]);

  const login = async (payload: LoginPayload) => {
    setIsLoading(true);
    try {
      const response = await authService.login(payload);
      if (response.success) {
        // Fetch user profile after login to verify role and get details
        const meResponse = await authService.getMe();
        if (meResponse.success && meResponse.data) {
          const loggedInUser = meResponse.data;
          setUser(loggedInUser);
          toast.success(response.message || "Admin login successful!");
          router.replace("/dashboard");
        } else {
          toast.error("Failed to retrieve profile after login.");
        }
      } else {
        toast.error(response.message || "Login failed.");
      }
    } catch (err: any) {
      toast.error(err.message || "Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await authService.logout();
      setUser(null);
      toast.success("Logged out successfully.");
      router.replace("/login");
    } catch (err: any) {
      toast.error(err.message || "Logout failed.");
      setUser(null);
      router.replace("/login");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        refetchUser: fetchProfile,
      }}
    >
      {isLoading ? (
        <div className="flex h-screen w-screen items-center justify-center bg-[#0c0c0e] text-white">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#e0b343] border-t-transparent" />
            <p className="text-sm font-medium text-zinc-400">Authenticating session...</p>
          </div>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
