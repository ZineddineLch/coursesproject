"use client";

import { useEffect, useState } from "react";
import StatisticsService from "@/services/statistics.service";
import TeacherService from "@/services/teacher.service";

export default function AdminPricingPage() {
  const [catalog, setCatalog] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [subjectId, setSubjectId] = useState("");
  const [levelId, setLevelId] = useState("");
  const [livePrice, setLivePrice] = useState("");
  const [replayPrice, setReplayPrice] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "" });

  const loadData = async () => {
    try {
      setLoading(true);
      const [catalogData, subjectsData, levelsData] = await Promise.all([
        StatisticsService.getPricingCatalog(),
        TeacherService.getAvailableSubjects(),
        TeacherService.getAvailableLevels(),
      ]);
      setCatalog(catalogData);
      setSubjects(subjectsData);
      setLevels(levelsData);
    } catch (err) {
      console.error("Failed to load pricing:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "" }), 3000);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!subjectId || !levelId || !livePrice || !replayPrice) {
      showToast("Veuillez remplir tous les champs.", "error");
      return;
    }
    try {
      setSaving(true);
      await StatisticsService.upsertPricing(subjectId, levelId, parseFloat(livePrice), parseFloat(replayPrice));
      showToast("Tarif enregistré avec succès.");
      setSubjectId(""); setLevelId(""); setLivePrice(""); setReplayPrice("");
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || "Erreur d'enregistrement.", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-700 rounded-full animate-spin" />
        <p className="text-xs text-slate-500">Chargement de la grille tarifaire...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {toast.message && (
        <div className={`fixed bottom-6 right-6 z-50 p-4 rounded-xl shadow-lg border text-xs font-semibold ${
          toast.type === "error" ? "bg-red-500/10 border-red-500/20 text-red-600" : "bg-emerald-500/10 border-emerald-500/20 text-emerald-600"
        }`}>{toast.message}</div>
      )}

      <div>
        <h3 className="text-lg font-bold font-outfit">Configuration des Tarifs</h3>
        <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
          Définissez les prix de base par matière et niveau. Ces tarifs servent de référence lors de la publication des cours.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        {/* Form */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h4 className="text-sm font-bold font-outfit border-b border-slate-100 dark:border-slate-800 pb-3 mb-5">
            Ajouter / Modifier un tarif
          </h4>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Matière</label>
              <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs" required>
                <option value="">Sélectionner</option>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Niveau</label>
              <select value={levelId} onChange={(e) => setLevelId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs" required>
                <option value="">Sélectionner</option>
                {levels.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Tarif Live (DA)</label>
                <input type="number" value={livePrice} onChange={(e) => setLivePrice(e.target.value)} min="0"
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs" required />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Tarif Replay (DA)</label>
                <input type="number" value={replayPrice} onChange={(e) => setReplayPrice(e.target.value)} min="0"
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs" required />
              </div>
            </div>
            <button type="submit" disabled={saving}
              className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2">
              {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Enregistrer le tarif"}
            </button>
          </form>
        </div>

        {/* Current Pricing Table */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h4 className="text-sm font-bold font-outfit mb-4">Grille tarifaire actuelle</h4>
          {catalog.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">Aucun tarif configuré.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400">
                    <th className="pb-3 font-semibold">Matière</th>
                    <th className="pb-3 font-semibold">Niveau</th>
                    <th className="pb-3 text-right font-semibold">Tarif Live</th>
                    <th className="pb-3 text-right font-semibold">Tarif Replay</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {catalog.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/10">
                      <td className="py-3.5 font-bold">{p.subject.name}</td>
                      <td className="py-3.5">{p.level.name}</td>
                      <td className="py-3.5 text-right font-semibold text-blue-700 dark:text-blue-400">{p.livePrice} DA</td>
                      <td className="py-3.5 text-right font-semibold text-amber-600 dark:text-amber-400">{p.replayPrice} DA</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
