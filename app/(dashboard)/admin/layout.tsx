import { redirect } from "next/navigation";
import { getAuthUser } from "@/lib/auth";
import DashboardNav from "@/app/components/DashboardNav";

const adminLinks = [
  {
    href: "/admin",
    label: "Панель",
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    ),
  },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getAuthUser();
  if (!user || user.role !== "ADMIN") redirect("/login");

  return (
    <DashboardNav
      links={adminLinks}
      user={{ name: user.email, email: user.email, role: user.role }}
    >
      {children}
    </DashboardNav>
  );
}
