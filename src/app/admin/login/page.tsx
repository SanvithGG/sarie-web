"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.user) {
        setErrorMsg(error?.message ?? "Invalid email or password.");
        setLoading(false);
        return;
      }

      // Verify user is in admin_users
      const { data: adminRow } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (!adminRow) {
        await supabase.auth.signOut();
        setErrorMsg(
          "This account is not authorized as an atelier administrator."
        );
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setErrorMsg("Unable to sign in right now. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:py-20">
      <div className="rounded-3xl border border-[#e5dac9] bg-[#fffdf9] p-6 sm:p-8 shadow-sm space-y-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#8e1b2b]">
            Atelier Backoffice
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#1f1916]">
            Admin Sign In
          </h1>
          <p className="text-sm text-[#5f544d]">
            Sign in with your Supabase admin credentials to add, edit, or mark
            sarees sold out.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border border-[#8e1b2b]/40 bg-[#8e1b2b]/10 px-4 py-3 text-sm text-[#6d1320]"
            >
              {errorMsg}
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="admin-email"
              className="block text-sm font-medium text-[#1f1916]"
            >
              Email
            </label>
            <input
              id="admin-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@koraandzari.com"
              className="w-full min-h-[48px] rounded-xl border border-[#d6c7b2] bg-[#faf6f0] px-3.5 py-2.5 text-base text-[#1f1916]"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="admin-password"
                className="block text-sm font-medium text-[#1f1916]"
              >
                Password
              </label>
              <button
                type="button"
                aria-pressed={showPassword}
                onClick={() => setShowPassword((prev) => !prev)}
                className="text-xs font-medium text-[#8e1b2b] hover:underline"
              >
                {showPassword ? "Hide password" : "Show password"}
              </button>
            </div>
            <input
              id="admin-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[48px] rounded-xl border border-[#d6c7b2] bg-[#faf6f0] px-3.5 py-2.5 text-base text-[#1f1916]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full min-h-[48px] rounded-full bg-[#8e1b2b] px-6 py-3 text-sm font-semibold text-white hover:bg-[#6d1320] disabled:opacity-60 transition-colors"
          >
            {loading ? "Signing in..." : "Sign in to Atelier Admin"}
          </button>
        </form>

        <div className="border-t border-[#e5dac9] pt-4 text-center">
          <Link
            href="/catalogue"
            className="text-xs font-medium text-[#5f544d] hover:text-[#1f1916]"
          >
            ← Return to public saree catalogue
          </Link>
        </div>
      </div>
    </div>
  );
}
