"use client";

import { useEffect, useState } from "react";
import EnrollmentService from "@/services/enrollment.service";

export default function TeacherEnrollmentsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "" });

  const loadRequests = async () => {
    try {
      setLoading(true);
      const data = await EnrollmentService.getPendingRequestsForTeacher();
      setRequests(data);
    } catch (err) {
      showToast("Échec du chargement des demandes d'inscription.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "" }), 3000);
  };

  const handleRespond = async (id, status) => {
    try {
      setActionLoading(true);
      await EnrollmentService.respondToEnrollment(id, status);
      showToast(status === "ACCEPTED" ? "Inscription acceptée." : "Inscription refusée.");
      await loadRequests();
    } catch (err) {
      showToast("Erreur lors de la validation de l'inscription.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-700 rounded-full animate-spin" />
        <p className="text-xs text-slate-500">Chargement des demandes d'inscription...</p>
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
        <h3 className="text-lg font-bold font-outfit">Demandes d'inscriptions élèves</h3>
        <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
          Validez ou rejetez les demandes de participation envoyées par les élèves pour vos séances.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        {requests.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-xs text-slate-500">Aucune demande d'inscription en attente pour vos séances.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                  <th className="pb-3 font-semibold">Élève</th>
                  <th className="pb-3 font-semibold">Cours</th>
                  <th className="pb-3 font-semibold">Matière & Niveau</th>
                  <th className="pb-3 font-semibold">Date de séance</th>
                  <th className="pb-3 font-semibold">Reçu le</th>
                  <th className="pb-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {requests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10">
                    <td className="py-4 font-bold">
                      {req.studentProfile.user.firstName} {req.studentProfile.user.lastName}
                    </td>
                    <td className="py-4 font-semibold text-slate-700 dark:text-slate-350">
                      {req.session.publication?.topic || "Séance sans titre"}
                    </td>
                    <td className="py-4">
                      {req.session.subject.name} &bull; {req.session.level.name}
                    </td>
                    <td className="py-4 text-slate-550">
                      {new Date(req.session.scheduledAt).toLocaleString()}
                    </td>
                    <td className="py-4 text-slate-400">
                      {new Date(req.requestedAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 text-right space-x-3">
                      <button
                        onClick={() => handleRespond(req.id, "ACCEPTED")}
                        disabled={actionLoading}
                        className="bg-blue-700 hover:bg-blue-800 text-white px-3 py-1.5 rounded-lg font-bold text-[10px] transition-colors"
                      >
                        Accepter
                      </button>
                      <button
                        onClick={() => handleRespond(req.id, "REJECTED")}
                        disabled={actionLoading}
                        className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-350 px-3 py-1.5 rounded-lg font-bold text-[10px] transition-colors"
                      >
                        Refuser
                      </button>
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
