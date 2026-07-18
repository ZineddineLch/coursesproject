"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import api from "@/services/api";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    pendingTeachers: 0,
    totalTeachers: 0,
    totalStudents: 0,
    totalSessions: 0,
  });
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // Fetch pending applications
        const res = await api.get("/teachers/admin/pending");
        const pendingCount = res.data.data.length;
        setRecentApplications(res.data.data.slice(0, 3)); // show top 3

        // Mock/Fetch other stats for Sprint 1 representation
        setStats({
          pendingTeachers: pendingCount,
          totalTeachers: pendingCount + 5, // placeholder for seed data
          totalStudents: 12,
          totalSessions: 8,
        });
      } catch (err) {
        console.error("Error loading admin stats:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-700 to-indigo-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-10 bg-[radial-gradient(circle,rgba(255,255,255,1),transparent)]" />
        <h3 className="text-xl font-bold font-outfit">Bonjour, Administrateur</h3>
        <p className="text-xs text-blue-200 mt-1 max-w-xl">
          Bienvenue sur le tableau de contrôle de Les Cours. Gérez les inscriptions, examinez les candidatures d'enseignants et planifiez les cours de soutien.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Candidatures en attente</span>
          <p className="text-2xl font-bold mt-1 text-amber-500">
            {loading ? "..." : stats.pendingTeachers}
          </p>
          <Link href="/admin/teachers" className="text-[10px] text-blue-700 dark:text-blue-400 font-semibold hover:underline mt-2 inline-block">
            Examiner les dossiers &rarr;
          </Link>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Total Enseignants</span>
          <p className="text-2xl font-bold mt-1">
            {loading ? "..." : stats.totalTeachers}
          </p>
          <span className="text-[10px] text-slate-400 mt-2 inline-block">Enseignants validés</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Total Élèves</span>
          <p className="text-2xl font-bold mt-1">
            {loading ? "..." : stats.totalStudents}
          </p>
          <span className="text-[10px] text-slate-400 mt-2 inline-block">Inscriptions actives</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Séances Hebdomadaires</span>
          <p className="text-2xl font-bold mt-1">
            {loading ? "..." : stats.totalSessions}
          </p>
          <span className="text-[10px] text-slate-400 mt-2 inline-block">Planifiées cette semaine</span>
        </div>
      </div>

      {/* Main Layout Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Recent Applications Panel */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="text-sm font-bold font-outfit">Candidatures d'Enseignants Récentes</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">Dernières candidatures à examiner</p>
            </div>
            <Link href="/admin/teachers" className="text-xs text-blue-700 dark:text-blue-400 font-semibold hover:underline">
              Voir tout
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4">
              <div className="h-12 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse" />
              <div className="h-12 bg-slate-100 dark:bg-slate-800 rounded-xl animate-pulse" />
            </div>
          ) : recentApplications.length === 0 ? (
            <div className="text-center py-10 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50 dark:bg-slate-950/20">
              <p className="text-xs text-slate-400">Aucune candidature en attente de traitement.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentApplications.map((app) => (
                <div key={app.id} className="py-4 flex items-center justify-between first:pt-0 last:pb-0">
                  <div>
                    <p className="text-xs font-bold">
                      {app.user.firstName} {app.user.lastName}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{app.user.email}</p>
                  </div>
                  <Link
                    href={`/admin/teachers?review=${app.id}`}
                    className="text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-blue-500 hover:text-white dark:hover:bg-blue-500 py-1.5 px-3 rounded-lg transition-all"
                  >
                    Analyser le dossier
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions Panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold font-outfit mb-4">Raccourcis d'administration</h4>
            <div className="space-y-2">
              <Link
                href="/admin/teachers"
                className="block text-xs font-semibold p-3 border border-slate-100 dark:border-slate-800 rounded-xl hover:border-blue-500/20 hover:bg-slate-50 dark:hover:bg-slate-850 transition-all"
              >
                📝 Traiter les candidatures
              </Link>
              <Link
                href="/admin/scheduling"
                className="block text-xs font-semibold p-3 border border-slate-100 dark:border-slate-800 rounded-xl hover:border-blue-500/20 hover:bg-slate-50 dark:hover:bg-slate-850 transition-all opacity-50 cursor-not-allowed"
                onClick={(e) => e.preventDefault()}
              >
                📅 Planifier des séances (Sprint 3)
              </Link>
              <Link
                href="/admin/pricing"
                className="block text-xs font-semibold p-3 border border-slate-100 dark:border-slate-800 rounded-xl hover:border-blue-500/20 hover:bg-slate-50 dark:hover:bg-slate-850 transition-all opacity-50 cursor-not-allowed"
                onClick={(e) => e.preventDefault()}
              >
                💲 Configurer les tarifs (Sprint 6)
              </Link>
            </div>
          </div>

          <div className="mt-6 border-t border-slate-100 dark:border-slate-800 pt-4 text-center">
            <span className="text-[9px] text-slate-400 uppercase tracking-wider block font-semibold">Les Cours v1.0.0</span>
          </div>
        </div>

      </div>
    </div>
  );
}
