"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, Mail, Lock, ArrowRight } from "lucide-react";
import { useStudyBuddy } from "@/context/StudyBuddyContext";

export default function LoginPage() {
  const router = useRouter();
  const { loginWithEmail, loginWithDemo, resetPassword, showToast } = useStudyBuddy();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await loginWithEmail(email, password);
    setLoading(false);
    if (res.ok) {
      router.push("/dashboard");
    } else {
      setError(res.error || "Unable to sign in.");
    }
  };

  const handleDemo = () => {
    loginWithDemo();
    router.push("/dashboard");
  };

  const handleReset = async () => {
    if (!email.trim()) {
      setError("Enter your email address first to reset your password.");
      return;
    }
    const res = await resetPassword(email.trim());
    if (res.ok) {
      showToast("Reset email sent", "Check your inbox for recovery instructions.", "success");
    } else {
      setError(res.error || "Could not send reset email.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F8FC] flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-[28px] bg-white border border-[#EBEAF2] p-7 md:p-8 shadow-[0_12px_36px_rgba(32,33,54,0.06)]">
        <Link href="/" className="flex items-center gap-2.5 justify-center mb-6">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#7257E8] to-[#477BFA] flex items-center justify-center text-white">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="text-xl font-extrabold text-[#202136]">
            Study<span className="text-[#7257E8]">Buddy</span>
          </span>
        </Link>

        <h1 className="text-2xl font-extrabold text-center text-[#202136]">
          Welcome back!
        </h1>
        <p className="text-sm text-[#777A91] text-center mt-1 mb-6">
          Sign in to continue your study streak.
        </p>

        <button
          onClick={handleDemo}
          className="w-full mb-5 py-3 rounded-2xl bg-[#EEE9FF] hover:bg-[#E1D8FF] text-[#5E43D4] font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          Continue in Demo Mode (No account needed)
        </button>

        <div className="relative flex items-center justify-center mb-5">
          <div className="border-t border-[#EBEAF2] w-full" />
          <span className="bg-white px-3 text-xs font-semibold text-[#777A91] absolute">
            or sign in with email
          </span>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-2xl bg-[#FFE8E8] text-[#991B1B] text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#202136] mb-1.5">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#777A91] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] focus:bg-white focus:border-[#7257E8] focus:outline-none text-sm"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-[#202136]">Password</label>
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-semibold text-[#7257E8] hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#777A91] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] focus:bg-white focus:border-[#7257E8] focus:outline-none text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-2xl bg-[#7257E8] hover:bg-[#5E43D4] disabled:opacity-60 text-white font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? "Signing in..." : "Sign In"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-sm text-[#777A91] mt-6">
          New to StudyBuddy?{" "}
          <Link href="/signup" className="text-[#7257E8] font-bold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
