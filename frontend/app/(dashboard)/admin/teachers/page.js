"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import api from "@/services/api";

export default function AdminTeachersPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Selected application for detail overlay/modal
  const [selectedApp, setSelectedApp] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "" });

  const reviewId = searchParams.get("review");

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const res = await api.get("/teachers/admin/pending");
      setApplications(res.data.data);
      
      // If reviewId is present in URL, auto-select it
      if (reviewId) {
        const found = res.data.data.find((a) => a.id === reviewId);
        if (found) {
          setSelectedApp(found);
        }
      }
    } catch (err) {
      showToast("Échec du chargement des candidatures", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [reviewId]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "" }), 4000);
  };

  const handleApprove = async (id) => {
    try {
      setActionLoading(true);
      const res = await api.patch(`/teachers/admin/applications/${id}/approve`);
      showToast(res.data.message || "Candidature approuvée avec succès.");
      setSelectedApp(null);
      router.replace("/admin/teachers");
      fetchApplications();
    } catch (err) {
      showToast(err.response?.data?.message || "Erreur lors de l'approbation", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (id) => {
    if (!rejectReason.trim()) {
      showToast("Le motif de rejet est obligatoire.", "error");
      return;
    }
    try {
      setActionLoading(true);
      const res = await api.patch(`/teachers/admin/applications/${id}/reject`, {
        rejectionReason: rejectReason,
      });
      showToast(res.data.message || "Candidature rejetée.");
      setSelectedApp(null);
      setRejectReason("");
      setShowRejectForm(false);
      router.replace("/admin/teachers");
      fetchApplications();
    } catch (err) {
      showToast(err.response?.data?.message || "Erreur lors du rejet", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const selectApp = (app) => {
    setSelectedApp(app);
    setShowRejectForm(false);
    setRejectReason("");
    router.push(`/admin/teachers?review=${app.id}`);
  };

  const closeReview = () => {
    setSelectedApp(null);
    router.push("/admin/teachers");
  };

  return (
    <div className="space-y-6">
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
        <h3 className="text-lg font-bold font-outfit">Candidatures en attente</h3>
        <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
          Examinez les dossiers professionnels déposés par les enseignants et validez leurs accès.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        
        {/* Applications List */}
        <div className="lg:col-span-2 space-y-4">
          {loading ? (
            <div className="space-y-4">
              <div className="h-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl animate-pulse" />
              <div className="h-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl animate-pulse" />
            </div>
          ) : applications.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-12 text-center">
              <p className="text-xs text-slate-500">Aucune candidature d'enseignant en attente pour le moment.</p>
            </div>
          ) : (
            applications.map((app) => (
              <div
                key={app.id}
                onClick={() => selectApp(app)}
                className={`bg-white dark:bg-slate-900 border p-5 rounded-2xl cursor-pointer hover:border-blue-500/40 transition-all flex items-center justify-between shadow-sm ${
                  selectedApp?.id === app.id ? "border-blue-700 ring-2 ring-blue-500/10" : "border-slate-200 dark:border-slate-800"
                }`}
              >
                <div>
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {app.user.firstName} {app.user.lastName}
                  </h4>
                  <p className="text-[10px] text-slate-400 mt-1">{app.user.email} &bull; {app.user.phone}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[9px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full">
                    En attente
                  </span>
                  <span className="text-xs text-slate-400">&rarr;</span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Application details / analysis side panel */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm min-h-[300px]">
          {selectedApp ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <h4 className="text-xs font-bold">Détails Candidat</h4>
                  <p className="text-[9px] text-slate-400 mt-0.5">
                    Reçu le {new Date(selectedApp.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={closeReview}
                  className="text-xs text-slate-400 hover:text-slate-600"
                >
                  Fermer
                </button>
              </div>

              {/* Personal details */}
              <div className="space-y-1.5 text-xs">
                <p><span className="text-slate-400">Nom :</span> <span className="font-semibold">{selectedApp.user.lastName}</span></p>
                <p><span className="text-slate-400">Prénom :</span> <span className="font-semibold">{selectedApp.user.firstName}</span></p>
                <p><span className="text-slate-400">Email :</span> <span className="font-semibold">{selectedApp.user.email}</span></p>
                <p><span className="text-slate-400">Téléphone :</span> <span className="font-semibold">{selectedApp.user.phone}</span></p>
              </div>

              {/* Bio details */}
              <div>
                <span className="text-[10px] text-slate-400 font-bold block mb-1">Présentation</span>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-850">
                  {selectedApp.bio || "Aucune biographie fournie."}
                </p>
              </div>

              {/* Justificatif Documents */}
              <div>
                <span className="text-[10px] text-slate-400 font-bold block mb-1.5">Documents justificatifs</span>
                <div className="space-y-1.5">
                  {selectedApp.documents && selectedApp.documents.map((doc, idx) => (
                    <a
                      key={idx}
                      href={`http://localhost:5000/${doc.path}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block p-2 border border-slate-100 dark:border-slate-800 rounded-xl text-[10px] font-semibold text-blue-700 dark:text-blue-400 hover:bg-slate-50 dark:hover:bg-slate-950 truncate transition-colors"
                    >
                      📄 {doc.name} (ouvrir)
                    </a>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-3">
                {!showRejectForm ? (
                  <div className="flex gap-4">
                    <button
                      onClick={() => handleApprove(selectedApp.id)}
                      disabled={actionLoading}
                      className="flex-1 bg-blue-750 hover:bg-blue-800 text-white font-semibold py-2.5 rounded-xl text-xs transition-colors shadow-sm disabled:opacity-50"
                    >
                      Approuver
                    </button>
                    <button
                      onClick={() => setShowRejectForm(true)}
                      disabled={actionLoading}
                      className="flex-1 bg-red-650 hover:bg-red-700 text-white font-semibold py-2.5 rounded-xl text-xs transition-colors shadow-sm disabled:opacity-50"
                    >
                      Rejeter
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <label className="block text-[10px] font-bold text-slate-400">
                      Motif du rejet *
                    </label>
                    <textarea
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      rows={3}
                      className="w-full text-xs p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 rounded-xl focus:outline-none focus:border-red-500"
                      placeholder="Indiquez les justificatifs manquants ou les informations incorrectes..."
                    />
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleReject(selectedApp.id)}
                        disabled={actionLoading}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 rounded-xl text-[10px] transition-all"
                      >
                        Valider le rejet
                      </button>
                      <button
                        onClick={() => setShowRejectForm(false)}
                        disabled={actionLoading}
                        className="flex-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-400 font-semibold py-2 rounded-xl text-[10px] transition-all"
                      >
                        Annuler
                      </button>
                    </div>
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <span className="text-3xl mb-3">🔍</span>
              <p className="text-xs text-slate-400 font-medium">Sélectionnez une candidature pour l'analyser.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
