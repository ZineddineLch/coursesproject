"use client";

import { useEffect, useState } from "react";
import SessionService from "@/services/session.service";

export default function AdminSchedulingPage() {
  const [teachers, setTeachers] = useState([]);
  const [pendingCancellations, setPendingCancellations] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  
  // Scheduling form states
  const [subjectId, setSubjectId] = useState("");
  const [levelId, setLevelId] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(60);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "" });

  const loadData = async () => {
    try {
      setLoading(true);
      const [teachersList, cancellationsList] = await Promise.all([
        SessionService.getTeachersForScheduling(),
        SessionService.getPendingCancellations(),
      ]);
      setTeachers(teachersList);
      setPendingCancellations(cancellationsList);
    } catch (err) {
      showToast("Échec du chargement des données de planification.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "" }), 3000);
  };

  const handleSelectTeacher = (teacher) => {
    setSelectedTeacher(teacher);
    setSubjectId("");
    setLevelId("");
  };

  const handleScheduleSession = async (e) => {
    e.preventDefault();
    if (!selectedTeacher) {
      showToast("Veuillez d'abord sélectionner un enseignant.", "error");
      return;
    }
    if (!subjectId || !levelId || !scheduledAt) {
      showToast("Veuillez remplir tous les champs du formulaire.", "error");
      return;
    }

    try {
      setSubmitting(true);
      await SessionService.scheduleSession({
        teacherProfileId: selectedTeacher.id,
        subjectId,
        levelId,
        scheduledAt,
        durationMinutes,
      });
      showToast("Séance planifiée avec succès !");
      setSubjectId("");
      setLevelId("");
      setScheduledAt("");
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || "Erreur de planification de séance.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleApproveCancellation = async (id) => {
    try {
      setActionLoading(true);
      await SessionService.approveCancellation(id);
      showToast("Séance annulée et publication retirée.");
      await loadData();
    } catch (err) {
      showToast("Erreur lors de l'approbation de l'annulation.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectCancellation = async (id) => {
    try {
      setActionLoading(true);
      await SessionService.rejectCancellation(id);
      showToast("Demande d'annulation rejetée.");
      await loadData();
    } catch (err) {
      showToast("Erreur lors du rejet de l'annulation.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Find teacher profile matching selectedSubjectId to list compatible levels
  const getLevelsForSelectedSubject = () => {
    if (!selectedTeacher || !subjectId) return [];
    const selectedSub = selectedTeacher.subjects.find((s) => s.subject.id === subjectId);
    return selectedSub ? selectedSub.levels : [];
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-700 rounded-full animate-spin" />
        <p className="text-xs text-slate-500">Chargement des données de planification...</p>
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
        <h3 className="text-lg font-bold font-outfit">Planification & Gestion des Séances</h3>
        <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
          Planifiez de nouveaux cours basés sur les disponibilités des enseignants et gérez les demandes d'annulation.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        {/* Step 1: Teacher Picker */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
          <h4 className="text-sm font-bold font-outfit">1. Sélectionner un Enseignant</h4>
          <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
            {teachers.map((t) => {
              const isSelected = selectedTeacher?.id === t.id;
              return (
                <div
                  key={t.id}
                  onClick={() => handleSelectTeacher(t)}
                  className={`p-3.5 border rounded-xl cursor-pointer hover:border-blue-500/40 transition-all ${
                    isSelected
                      ? "border-blue-700 bg-blue-500/5"
                      : "border-slate-200 dark:border-slate-800"
                  }`}
                >
                  <p className="text-xs font-bold">{t.user.firstName} {t.user.lastName}</p>
                  <p className="text-[9px] text-slate-400 mt-0.5">{t.user.email}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step 2: Scheduling Form */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h4 className="text-sm font-bold font-outfit border-b border-slate-100 dark:border-slate-800 pb-3 mb-5">
            2. Paramètres de la Séance
          </h4>

          {selectedTeacher ? (
            <form onSubmit={handleScheduleSession} className="space-y-5">
              <div className="p-4 bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-xl space-y-2">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Enseignant sélectionné</p>
                <p className="text-xs font-bold">{selectedTeacher.user.firstName} {selectedTeacher.user.lastName}</p>
                
                {/* Availability listing */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-850">
                  <span className="text-[9px] text-slate-400 font-bold block mb-1">Disponibilités hebdomadaires :</span>
                  {selectedTeacher.subjects.length === 0 ? (
                    <span className="text-[10px] text-red-500 block">Cet enseignant n'a déclaré aucune matière.</span>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedTeacher.availabilities && selectedTeacher.availabilities.length > 0 ? (
                        selectedTeacher.availabilities.map((av) => (
                          <span key={av.id} className="text-[9px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-semibold text-slate-650 dark:text-slate-350">
                            {av.dayOfWeek} : {av.startTime}-{av.endTime}
                          </span>
                        ))
                      ) : (
                        <span className="text-[10px] text-amber-500 font-semibold">Aucun créneau de disponibilité déclaré.</span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Matière de cours
                  </label>
                  <select
                    value={subjectId}
                    onChange={(e) => {
                      setSubjectId(e.target.value);
                      setLevelId("");
                    }}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-blue-500 text-xs transition-colors"
                    required
                  >
                    <option value="">Sélectionnez la matière</option>
                    {selectedTeacher.subjects.map((sub) => (
                      <option key={sub.subject.id} value={sub.subject.id}>{sub.subject.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Niveau scolaire
                  </label>
                  <select
                    value={levelId}
                    onChange={(e) => setLevelId(e.target.value)}
                    disabled={!subjectId}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-blue-500 text-xs transition-colors disabled:opacity-50"
                    required
                  >
                    <option value="">Sélectionnez le niveau</option>
                    {getLevelsForSelectedSubject().map((lvl) => (
                      <option key={lvl.id} value={lvl.id}>{lvl.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Date et heure de début
                  </label>
                  <input
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-blue-500 text-xs transition-colors"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Durée du cours (minutes)
                  </label>
                  <input
                    type="number"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-blue-500 text-xs transition-colors"
                    min="15"
                    max="300"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || selectedTeacher.subjects.length === 0}
                className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  "Créer et Planifier la séance"
                )}
              </button>
            </form>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <span className="text-3xl mb-3">👈</span>
              <p className="text-xs text-slate-400 font-medium">Veuillez sélectionner un enseignant dans la liste de gauche pour configurer la séance.</p>
            </div>
          )}
        </div>
      </div>

      {/* Part 3: Cancellation Requests review table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="mb-4">
          <h4 className="text-sm font-bold font-outfit">Demandes d'annulation de séances</h4>
          <p className="text-[10px] text-slate-400 mt-0.5">Validez ou rejetez les demandes d'annulation transmises par les professeurs.</p>
        </div>

        {pendingCancellations.length === 0 ? (
          <div className="text-center py-10 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50 dark:bg-slate-950/20">
            <p className="text-xs text-slate-400">Aucune demande d'annulation en attente.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                  <th className="pb-3 font-semibold">Enseignant</th>
                  <th className="pb-3 font-semibold">Séance</th>
                  <th className="pb-3 font-semibold">Date & Heure</th>
                  <th className="pb-3 font-semibold">Motif</th>
                  <th className="pb-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {pendingCancellations.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10">
                    <td className="py-3.5 font-bold">
                      {req.teacherProfile.user.firstName} {req.teacherProfile.user.lastName}
                    </td>
                    <td className="py-3.5">
                      {req.session.subject.name} &bull; {req.session.level.name}
                    </td>
                    <td className="py-3.5">
                      {new Date(req.session.scheduledAt).toLocaleString()}
                    </td>
                    <td className="py-3.5 text-slate-500 max-w-[250px] truncate" title={req.reason}>
                      {req.reason}
                    </td>
                    <td className="py-3.5 text-right space-x-3">
                      <button
                        onClick={() => handleApproveCancellation(req.id)}
                        disabled={actionLoading}
                        className="bg-red-500/10 hover:bg-red-500 text-red-600 hover:text-white px-3 py-1 rounded-lg font-bold text-[10px] transition-colors"
                      >
                        Valider l'annulation
                      </button>
                      <button
                        onClick={() => handleRejectCancellation(req.id)}
                        disabled={actionLoading}
                        className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-350 px-3 py-1 rounded-lg font-bold text-[10px] transition-colors"
                      >
                        Rejeter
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
