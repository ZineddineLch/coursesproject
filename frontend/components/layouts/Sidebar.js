"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import useAuthStore from "@/store/authStore";
import useTranslation from "@/hooks/useTranslation";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { t } = useTranslation();

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  if (!user) return null;

  // Define sidebar menu options depending on user role
  const getNavLinks = () => {
    switch (user.role) {
      case "ADMIN":
        return [
          { href: "/admin/dashboard", label: t("adminDashboard") },
          { href: "/admin/teachers", label: t("candidatures") },
          { href: "/admin/scheduling", label: t("planification") },
          { href: "/admin/publications", label: t("publications") },
          { href: "/admin/pricing", label: t("pricing") },
          { href: "/admin/transactions", label: t("transactions") },
          { href: "/admin/statistics", label: t("statistics") },
          { href: "/admin/feedback", label: t("feedback") },
        ];
      case "TEACHER":
        return [
          { href: "/teacher/dashboard", label: t("dashboard") },
          { href: "/teacher/subjects", label: t("mySubjects") },
          { href: "/teacher/availability", label: t("myAvailability") },
          { href: "/teacher/sessions", label: t("mySessions") },
          { href: "/teacher/publications", label: t("publications") },
          { href: "/teacher/enrollments", label: t("myEnrollments") },
          { href: "/teacher/students", label: t("myStudents") },
          { href: "/teacher/revenue", label: t("myRevenue") },
          { href: "/teacher/profile", label: t("myProfile") },
        ];
      case "STUDENT":
      default:
        return [
          { href: "/student/dashboard", label: t("dashboard") },
          { href: "/student/search", label: t("searchCourses") },
          { href: "/student/sessions", label: t("mySessions") },
          { href: "/student/replays", label: t("replays") },
          { href: "/student/history", label: t("history") },
          { href: "/student/profile", label: t("myProfile") },
        ];
    }
  };

  const navLinks = getNavLinks();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 text-slate-100 flex flex-col border-r border-slate-800 hidden md:flex">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-slate-800">
        <Link href="/" className="text-xl font-bold bg-gradient-to-r from-blue-400 to-amber-400 bg-clip-text text-transparent font-outfit">
          Les Cours
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {navLinks.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center px-4 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                isActive
                  ? "bg-blue-700 text-white shadow-md shadow-blue-700/20"
                  : "hover:bg-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      {/* User Actions footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="min-w-0">
            <p className="text-xs font-bold truncate text-slate-200">
              {user.firstName} {user.lastName}
            </p>
            <p className="text-[10px] text-slate-500 truncate mt-0.5">
              {user.role === "ADMIN" ? t("admin") : user.role === "TEACHER" ? t("teacher") : t("student")}
            </p>
          </div>
          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full flex-shrink-0" />
        </div>

        <button
          onClick={handleLogout}
          className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-2.5 px-4 rounded-xl text-xs transition-colors"
        >
          {t("logout")}
        </button>
      </div>
    </aside>
  );
}
export { Sidebar };
