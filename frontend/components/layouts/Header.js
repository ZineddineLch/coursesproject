"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import useAuthStore from "@/store/authStore";
import useTranslation from "@/hooks/useTranslation";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { t, locale, toggleLanguage } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!user) return null;

  // Derive page titles
  const getPageTitle = () => {
    if (pathname.includes("/admin/dashboard")) return t("adminDashboard");
    if (pathname.includes("/admin/teachers")) return t("candidatures");
    if (pathname.includes("/admin/scheduling")) return t("planification");
    if (pathname.includes("/admin/publications")) return t("publications");
    if (pathname.includes("/admin/pricing")) return t("pricing");
    if (pathname.includes("/admin/transactions")) return t("transactions");
    if (pathname.includes("/admin/statistics")) return t("statistics");
    if (pathname.includes("/admin/feedback")) return t("feedback");
    
    if (pathname.includes("/teacher/dashboard")) return t("dashboard");
    if (pathname.includes("/teacher/subjects")) return t("mySubjects");
    if (pathname.includes("/teacher/availability")) return t("myAvailability");
    if (pathname.includes("/teacher/sessions")) return t("mySessions");
    if (pathname.includes("/teacher/publications")) return t("publications");
    if (pathname.includes("/teacher/enrollments")) return t("myEnrollments");
    
    if (pathname.includes("/student/dashboard")) return t("dashboard");
    if (pathname.includes("/student/search")) return t("searchCourses");
    if (pathname.includes("/student/sessions")) return t("mySessions");
    if (pathname.includes("/student/replays")) return t("history");
    if (pathname.includes("/student/profile")) return t("myProfile");

    const segments = pathname.split("/");
    const last = segments[segments.length - 1];
    return last.charAt(0).toUpperCase() + last.slice(1);
  };

  const title = getPageTitle();

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <header className="h-16 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 flex items-center justify-between sticky top-0 z-30">
      
      {/* Page Title */}
      <h2 className="text-sm font-extrabold font-outfit truncate text-slate-800 dark:text-slate-200">
        {title}
      </h2>

      {/* Right Actions */}
      <div className="flex items-center gap-4">
        {/* Language Switch Button */}
        <button
          onClick={toggleLanguage}
          className="text-[10px] font-bold border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-950 transition-colors"
        >
          🌐 {locale === "fr" ? "العربية" : "Français"}
        </button>

        {/* Notification Icon */}
        <div className="relative cursor-pointer w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-850 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-slate-100 transition-colors">
          <span className="text-sm">🔔</span>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-700 rounded-full" />
        </div>

        {/* User Quick Info */}
        <div className="hidden sm:flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
              {user.firstName} {user.lastName}
            </p>
            <span className="text-[9px] font-semibold bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-500 dark:text-slate-400">
              {user.role}
            </span>
          </div>
        </div>

        {/* Mobile Menu Toggle Button */}
        <button
          onClick={toggleMobileMenu}
          className="md:hidden w-8 h-8 flex items-center justify-center border border-slate-200 dark:border-slate-800 rounded-xl"
        >
          <span className="text-sm">☰</span>
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="absolute top-16 left-0 right-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 p-4 shadow-xl z-50 flex flex-col gap-4 md:hidden">
          <div className="flex items-center justify-between px-2 pb-2 border-b border-slate-100 dark:border-slate-850">
            <div>
              <p className="text-xs font-bold">{user.firstName} {user.lastName}</p>
              <p className="text-[10px] text-slate-400 mt-0.5">{user.role}</p>
            </div>
            <button
              onClick={handleLogout}
              className="text-xs text-red-500 font-semibold"
            >
              {t("logout")}
            </button>
          </div>
        </div>
      )}

    </header>
  );
}
export { Header };
