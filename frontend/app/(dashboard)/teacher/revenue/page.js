"use client";

import { useEffect, useState } from "react";
import PaymentService from "@/services/payment.service";

export default function TeacherRevenuePage() {
  const [stats, setStats] = useState({ totalEarnings: 0, totalSalesCount: 0 });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ message: "", type: "" });

  const loadRevenueData = async () => {
    try {
      setLoading(true);
      const data = await PaymentService.getTeacherRevenue();
      setStats(data.stats);
      setHistory(data.history);
    } catch (err) {
      showToast("Échec du chargement des statistiques de revenus.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRevenueData();
  }, []);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "" }), 3000);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-700 rounded-full animate-spin" />
        <p className="text-xs text-slate-500">Chargement de vos rapports financiers...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Toast Alert */}
      {toast.message && (
        <div
          className={`fixed bottom-6 right-6 z-50 p-4 rounded-xl shadow-lg border text-xs font-semibold transition-all ${
            toast.type === "error"
              ? "bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400"
              : "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
          }`}
        >
          {toast.message}
        </div>
      )}

      <div>
        <h3 className="text-lg font-bold font-outfit">Mon Suivi de Revenus</h3>
        <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
          Suivez vos gains cumulés générés par vos séances de cours. La plateforme applique une répartition automatique de 70/30 en votre faveur.
        </p>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Total des gains encaissés (70%)</span>
          <p className="text-2xl font-bold mt-1 text-blue-700 dark:text-blue-400">
            {stats.totalEarnings} DA
          </p>
          <span className="text-[9px] text-slate-400 mt-2 block">Part nette enseignant versée sur votre solde</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Nombre d'inscriptions payées</span>
          <p className="text-2xl font-bold mt-1">
            {stats.totalSalesCount} ventes
          </p>
          <span className="text-[9px] text-slate-400 mt-2 block">Volume d'élèves cumulé</span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex flex-col justify-center">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-450">Taux de répartition</span>
          <p className="text-lg font-extrabold mt-1 text-amber-500">
            70% Enseignant / 30% Plateforme
          </p>
          <span className="text-[9px] text-slate-450 mt-1 block">Calculé automatiquement à chaque validation de paiement</span>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h4 className="text-sm font-bold font-outfit mb-4">Registre des transactions de ventes</h4>

        {history.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-xs text-slate-500">Aucune transaction de cours enregistrée à ce jour.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                  <th className="pb-3 font-semibold">Date</th>
                  <th className="pb-3 font-semibold">Élève</th>
                  <th className="pb-3 font-semibold">Type de cours</th>
                  <th className="pb-3 font-semibold">Thème</th>
                  <th className="pb-3 font-semibold text-right">Tarif payé</th>
                  <th className="pb-3 font-semibold text-right">Votre Part (70%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {history.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10">
                    <td className="py-3.5 text-slate-500">
                      {new Date(t.processedAt).toLocaleString()}
                    </td>
                    <td className="py-3.5 font-bold">
                      {t.student.firstName} {t.student.lastName}
                    </td>
                    <td className="py-3.5">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        t.type === "LIVE_SESSION"
                          ? "bg-blue-500/10 text-blue-700 dark:text-blue-400"
                          : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                      }`}>
                        {t.type === "LIVE_SESSION" ? "Séance Live" : "Achat Replay"}
                      </span>
                    </td>
                    <td className="py-3.5 text-slate-700 dark:text-slate-350">
                      {t.course}
                    </td>
                    <td className="py-3.5 text-right font-semibold">
                      {t.amount} DA
                    </td>
                    <td className="py-3.5 text-right font-bold text-blue-700 dark:text-blue-400">
                      {t.teacherShare} DA
                    </td>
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
