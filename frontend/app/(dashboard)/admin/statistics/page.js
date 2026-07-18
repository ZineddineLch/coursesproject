"use client";

import { useEffect, useState } from "react";
import StatisticsService from "@/services/statistics.service";

export default function AdminStatisticsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await StatisticsService.getPlatformStatistics();
        setStats(data);
      } catch (err) {
        console.error("Failed to load statistics:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-700 rounded-full animate-spin" />
        <p className="text-xs text-slate-500">Chargement des statistiques de la plateforme...</p>
      </div>
    );
  }

  if (!stats) return <p className="text-xs text-red-500 p-6">Erreur de chargement.</p>;

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-lg font-bold font-outfit">Statistiques de la Plateforme</h3>
        <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
          Vue d'ensemble financière, utilisateurs et cours les plus demandés.
        </p>
      </div>

      {/* Financial Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Chiffre d'affaires global</span>
          <p className="text-2xl font-bold mt-1 text-blue-700 dark:text-blue-400">{stats.financials.totalRevenue} DA</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Part enseignants (70%)</span>
          <p className="text-2xl font-bold mt-1 text-emerald-600">{stats.financials.totalTeacherEarnings} DA</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Profit plateforme (30%)</span>
          <p className="text-2xl font-bold mt-1 text-amber-500">{stats.financials.totalPlatformProfit} DA</p>
        </div>
      </div>

      {/* Users + Sessions Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm text-center">
          <p className="text-2xl font-bold">{stats.users.students}</p>
          <span className="text-[10px] text-slate-400 font-semibold">Élèves inscrits</span>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm text-center">
          <p className="text-2xl font-bold">{stats.users.teachers}</p>
          <span className="text-[10px] text-slate-400 font-semibold">Enseignants actifs</span>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm text-center">
          <p className="text-2xl font-bold">{stats.users.pendingTeachers}</p>
          <span className="text-[10px] text-slate-400 font-semibold">Candidatures en attente</span>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm text-center">
          <p className="text-2xl font-bold">{stats.sessions.published}</p>
          <span className="text-[10px] text-slate-400 font-semibold">Séances publiées</span>
        </div>
      </div>

      {/* Top Subjects */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h4 className="text-sm font-bold font-outfit mb-4">Matières les plus demandées</h4>
        <div className="space-y-3">
          {stats.topSubjects.length === 0 ? (
            <p className="text-xs text-slate-400">Aucune donnée disponible.</p>
          ) : (
            stats.topSubjects.sort((a, b) => b.count - a.count).map((s, i) => (
              <div key={i} className="flex items-center gap-4">
                <span className="text-xs font-bold w-32 truncate">{s.name}</span>
                <div className="flex-1 bg-slate-100 dark:bg-slate-800 rounded-full h-3 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-700 to-blue-500 rounded-full transition-all"
                    style={{ width: `${Math.min(100, (s.count / Math.max(...stats.topSubjects.map(x => x.count))) * 100)}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-slate-500 w-10 text-right">{s.count}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
