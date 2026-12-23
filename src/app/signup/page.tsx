"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, User, Mail, Lock, ArrowRight } from "lucide-react";
import { useStudyBuddy } from "@/context/StudyBuddyContext";

export default function SignupPage() {
  const router = useRouter();
  const { signupWithEmail, loginWithDemo } = useStudyBuddy();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    const res = await signupWithEmail(fullName.trim(), email.trim(), password);
    setLoading(false);
    if (res.ok) {
      router.push("/onboarding");
    } else {
      setError(res.error || "Unable to create account.");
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
          Create your account
        </h1>
        <p className="text-sm text-[#777A91] text-center mt-1 mb-6">
          Find compatible study buddies in under 2 minutes.
        </p>

        <button
          onClick={() => {
            loginWithDemo();
            router.push("/onboarding");
          }}
          className="w-full mb-5 py-3 rounded-2xl bg-[#EEE9FF] hover:bg-[#E1D8FF] text-[#5E43D4] font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          Try Demo Onboarding
        </button>

        {error && (
          <div className="mb-4 p-3 rounded-2xl bg-[#FFE8E8] text-[#991B1B] text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#202136] mb-1.5">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-[#777A91] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Maya Patel"
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] focus:bg-white focus:border-[#7257E8] focus:outline-none text-sm"
              />
            </div>
          </div>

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
            <label className="block text-xs font-bold text-[#202136] mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#777A91] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-[#EBEAF2] bg-[#F8F8FC] focus:bg-white focus:border-[#7257E8] focus:outline-none text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-2xl bg-[#7257E8] hover:bg-[#5E43D4] disabled:opacity-60 text-white font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? "Creating account..." : "Continue to Onboarding"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-sm text-[#777A91] mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-[#7257E8] font-bold hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
