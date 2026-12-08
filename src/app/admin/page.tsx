import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getAllSarees } from "@/lib/sarees";
import { AdminDashboard } from "@/components/AdminDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Atelier Admin",
};

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: userData, error: userErr } = await supabase.auth.getUser();

  if (userErr || !userData?.user) {
    redirect("/admin/login");
  }

  const { data: adminRow } = await supabase
    .from("admin_users")
    .select("user_id, email")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (!adminRow) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center space-y-4">
        <h1 className="font-serif text-3xl font-semibold text-[#1f1916]">
          Access Restricted
        </h1>
        <p className="text-sm text-[#5f544d]">
          Signed in as <strong>{userData.user.email}</strong>, which is not
          listed in the atelier admin allowlist.
        </p>
        <form action="/auth/signout" method="post">
          <button
            type="submit"
            className="min-h-[44px] rounded-full bg-[#8e1b2b] px-6 py-2.5 text-sm font-semibold text-white"
          >
            Sign Out
          </button>
        </form>
      </div>
    );
  }

  const sarees = await getAllSarees();

  return (
    <AdminDashboard
      initialSarees={sarees}
      adminEmail={adminRow.email ?? userData.user.email ?? "Admin"}
    />
  );
}
