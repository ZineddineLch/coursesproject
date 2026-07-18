"use client";

import { useEffect, useState } from "react";
import TeacherService from "@/services/teacher.service";

const DAYS_OF_WEEK = [
  { value: "MONDAY", label: "Lundi" },
  { value: "TUESDAY", label: "Mardi" },
  { value: "WEDNESDAY", label: "Mercredi" },
  { value: "THURSDAY", label: "Jeudi" },
  { value: "FRIDAY", label: "Vendredi" },
  { value: "SATURDAY", label: "Samedi" },
  { value: "SUNDAY", label: "Dimanche" },
];

export default function TeacherAvailabilityPage() {
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form state
  const [day, setDay] = useState("MONDAY");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("11:00");
  
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "" });

  const loadAvailability = async () => {
    try {
      setLoading(true);
      const data = await TeacherService.getAvailability();
      setAvailability(data);
    } catch (err) {
      showToast("Échec du chargement des disponibilités.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAvailability();
  }, []);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "" }), 3000);
  };

  const handleAddSlot = async (e) => {
    e.preventDefault();
    if (startTime >= endTime) {
      showToast("L'heure de début doit être antérieure à l'heure de fin.", "error");
      return;
    }

    try {
      setActionLoading(true);
      await TeacherService.addAvailability(day, startTime, endTime);
      showToast("Créneau de disponibilité ajouté avec succès.");
      await loadAvailability();
    } catch (err) {
      showToast(err.response?.data?.message || "Erreur lors de l'ajout", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteSlot = async (id) => {
    try {
      setActionLoading(true);
      await TeacherService.deleteAvailability(id);
      showToast("Créneau de disponibilité supprimé.");
      await loadAvailability();
    } catch (err) {
      showToast(err.response?.data?.message || "Erreur lors de la suppression", "error");
    } finally {
      setActionLoading(false);
    }
  };

  // Group slots by day for clean display
  const getSlotsForDay = (dayValue) => {
    return availability.filter((slot) => slot.dayOfWeek === dayValue);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-700 rounded-full animate-spin" />
        <p className="text-xs text-slate-500">Chargement de votre calendrier de disponibilités...</p>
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
        <h3 className="text-lg font-bold font-outfit">Mes Disponibilités hebdomadaires</h3>
        <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
          Indiquez vos plages horaires de disponibilité. Ces créneaux seront utilisés par l'administration pour planifier vos séances de cours.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        {/* Availability Form */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
          <h4 className="text-sm font-bold font-outfit border-b border-slate-100 dark:border-slate-800 pb-3">
            Ajouter une plage horaire
          </h4>

          <form onSubmit={handleAddSlot} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Jour de la semaine
              </label>
              <select
                value={day}
                onChange={(e) => setDay(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-blue-500 text-xs transition-colors"
              >
                {DAYS_OF_WEEK.map((d) => (
                  <option key={d.value} value={d.value}>{d.label}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Heure de début
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-blue-500 text-xs transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Heure de fin
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-blue-500 text-xs transition-colors"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={actionLoading}
              className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
            >
              {actionLoading ? (
                <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                "Ajouter le créneau"
              )}
            </button>
          </form>
        </div>

        {/* Weekly Calendar Slots Display */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
            <h4 className="text-sm font-bold font-outfit mb-4">Mon emploi du temps hebdomadaire</h4>

            <div className="space-y-4">
              {DAYS_OF_WEEK.map((d) => {
                const slots = getSlotsForDay(d.value);
                return (
                  <div key={d.value} className="border-b border-slate-100 dark:border-slate-800/80 pb-4 last:border-0 last:pb-0">
                    <h5 className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">{d.label}</h5>
                    
                    {slots.length === 0 ? (
                      <p className="text-[10px] text-slate-400 italic pl-2">Aucun créneau de cours déclaré.</p>
                    ) : (
                      <div className="flex flex-wrap gap-2.5 pl-2">
                        {slots.map((slot) => (
                          <div
                            key={slot.id}
                            className="inline-flex items-center gap-2 bg-slate-50 dark:bg-slate-950 px-3 py-1.5 border border-slate-150 dark:border-slate-850 rounded-xl text-[11px] font-semibold"
                          >
                            <span>🕒 {slot.startTime} - {slot.endTime}</span>
                            <button
                              onClick={() => handleDeleteSlot(slot.id)}
                              disabled={actionLoading}
                              className="text-red-500 hover:text-red-700 font-bold ml-1 hover:scale-110 transition-transform"
                              title="Supprimer ce créneau"
                            >
                              &times;
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
