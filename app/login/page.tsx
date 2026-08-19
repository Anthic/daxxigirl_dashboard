"use client";

import React, { useState } from "react";
import Image from "next/image";
import { FiEye, FiEyeOff, FiLock, FiMail } from "react-icons/fi";
import { useAuth } from "@/components/providers/AuthProvider";

export default function AdminLoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsLoading(true);
    try {
      await login({ email, password });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-[#0c0c0e] text-white p-6">
      {/* Background Decorative Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-[rgba(224,179,67,0.05)] rounded-full blur-3xl pointer-events-none" />

      {/* Admin Login Card */}
      <div className="relative w-full max-w-[440px] rounded-2xl bg-[#131317] border border-[#1e1e24] p-8 md:p-10 shadow-2xl flex flex-col gap-6 backdrop-blur-xl">
        {/* Logo Header */}
        <div className="flex flex-col items-center gap-3 text-center">
          <Image
            src="/images/logo.png"
            alt="Dexxigirl Logo"
            width={160}
            height={50}
            className="object-contain"
            priority
          />
          <div className="mt-2 flex flex-col gap-1">
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Admin Portal
            </h1>
            <p className="text-xs text-zinc-400 font-medium">
              Sign in with your administrator credentials
            </p>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 mt-2">
          {/* Email Field */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-zinc-300 tracking-wide uppercase">
              Email Address
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-zinc-500">
                <FiMail size={18} />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="admin@dexxigirl.com"
                className="w-full h-12 pl-11 pr-4 bg-zinc-900/60 border border-[#1e1e24] rounded-xl text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#e0b343]/60 transition-all font-medium"
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-zinc-300 tracking-wide uppercase">
              Password
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-zinc-500">
                <FiLock size={18} />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full h-12 pl-11 pr-11 bg-zinc-900/60 border border-[#1e1e24] rounded-xl text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-[#e0b343]/60 transition-all font-medium tracking-widest"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
              </button>
            </div>
          </div>

          {/* Sign In Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 rounded-xl bg-gradient-to-r from-[#e0b343] to-[#c5a85a] hover:from-[#ecd059] hover:to-[#d4b563] text-zinc-950 font-bold text-sm tracking-wide shadow-lg shadow-[rgba(197,168,90,0.15)] active:scale-[0.98] transition-all flex items-center justify-center mt-3 disabled:opacity-50"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-950 border-t-transparent" />
                <span>Signing in...</span>
              </div>
            ) : (
              "Sign In to Dashboard"
            )}
          </button>
        </form>

        {/* Footer Note */}
        <div className="text-center mt-2 border-t border-[#1e1e24] pt-4">
          <p className="text-[11px] text-zinc-500 font-medium">
            Protected area. Authorized administrators only.
          </p>
        </div>
      </div>
    </div>
  );
}
