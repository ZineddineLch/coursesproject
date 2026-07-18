"use client";

import { useEffect, useState } from "react";
import StatisticsService from "@/services/statistics.service";

export default function AdminTransactionsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await StatisticsService.getPlatformStatistics();
        setStats(data);
      } catch (err) {
        console.error("Failed to load transactions:", err);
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
        <p className="text-xs text-slate-500">Chargement du registre des transactions...</p>
      </div>
    );
  }

  if (!stats) return <p className="text-xs text-red-500 p-6">Erreur de chargement.</p>;

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-lg font-bold font-outfit">Registre des Transactions</h3>
        <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
          Journal détaillé de toutes les transactions financières de la plateforme (paiements élèves, répartition 70/30).
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Total encaissé</span>
          <p className="text-xl font-bold mt-1 text-blue-700 dark:text-blue-400">{stats.financials.totalRevenue} DA</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Reversé aux enseignants</span>
          <p className="text-xl font-bold mt-1 text-emerald-600">{stats.financials.totalTeacherEarnings} DA</p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Commission plateforme</span>
          <p className="text-xl font-bold mt-1 text-amber-500">{stats.financials.totalPlatformProfit} DA</p>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h4 className="text-sm font-bold font-outfit mb-4">Détail des opérations</h4>
        {stats.transactions.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-8">Aucune transaction enregistrée.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold">Enseignant</th>
                  <th className="pb-3 font-semibold">Cours</th>
                  <th className="pb-3 text-right font-semibold">Montant total</th>
                  <th className="pb-3 text-right font-semibold">Part Enseignant</th>
                  <th className="pb-3 text-right font-semibold">Part Plateforme</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {stats.transactions.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10">
                    <td className="py-3.5 text-slate-500">{new Date(t.processedAt).toLocaleString()}</td>
                    <td className="py-3.5 font-bold">{t.teacher}</td>
                    <td className="py-3.5 text-slate-700 dark:text-slate-300">{t.course}</td>
                    <td className="py-3.5 text-right font-semibold">{t.totalAmount} DA</td>
                    <td className="py-3.5 text-right font-semibold text-emerald-600">{t.teacherAmount} DA</td>
                    <td className="py-3.5 text-right font-semibold text-amber-500">{t.platformAmount} DA</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
