"use client";

import { useEffect, useState } from "react";
import TeacherService from "@/services/teacher.service";

export default function TeacherSubjectsPage() {
  const [availableSubjects, setAvailableSubjects] = useState([]);
  const [teacherSubjects, setTeacherSubjects] = useState([]);
  const [availableLevels, setAvailableLevels] = useState([]);
  const [selectedSubjectIds, setSelectedSubjectIds] = useState([]);
  
  // Selected levels per teacher-subject mapping { [teacherSubjectId]: [levelId1, levelId2...] }
  const [subjectLevels, setSubjectLevels] = useState({});

  const [loading, setLoading] = useState(true);
  const [savingSubjects, setSavingSubjects] = useState(false);
  const [savingLevels, setSavingLevels] = useState({});
  const [toast, setToast] = useState({ message: "", type: "" });

  const loadData = async () => {
    try {
      setLoading(true);
      const [allSubjs, mySubjs, allLvls] = await Promise.all([
        TeacherService.getAvailableSubjects(),
        TeacherService.getTeacherSubjects(),
        TeacherService.getAvailableLevels(),
      ]);

      setAvailableSubjects(allSubjs);
      setTeacherSubjects(mySubjs);
      setAvailableLevels(allLvls);
      setSelectedSubjectIds(mySubjs.map((s) => s.subjectId));

      // Build levels state
      const levelsMap = {};
      mySubjs.forEach((sub) => {
        levelsMap[sub.id] = sub.levels.map((l) => l.levelId);
      });
      setSubjectLevels(levelsMap);
    } catch (err) {
      showToast("Échec du chargement des matières et niveaux.", "error");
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

  const handleSubjectCheckbox = (id) => {
    if (selectedSubjectIds.includes(id)) {
      setSelectedSubjectIds(selectedSubjectIds.filter((sid) => sid !== id));
    } else {
      setSelectedSubjectIds([...selectedSubjectIds, id]);
    }
  };

  const handleSaveSubjects = async () => {
    try {
      setSavingSubjects(true);
      await TeacherService.saveTeacherSubjects(selectedSubjectIds);
      showToast("Liste des matières mise à jour avec succès.");
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || "Erreur lors de l'enregistrement", "error");
    } finally {
      setSavingSubjects(false);
    }
  };

  const handleLevelCheckbox = (teacherSubjectId, levelId) => {
    const current = subjectLevels[teacherSubjectId] || [];
    let updated;
    if (current.includes(levelId)) {
      updated = current.filter((id) => id !== levelId);
    } else {
      updated = [...current, levelId];
    }
    setSubjectLevels({
      ...subjectLevels,
      [teacherSubjectId]: updated,
    });
  };

  const handleSaveLevels = async (teacherSubjectId) => {
    try {
      setSavingLevels({ ...savingLevels, [teacherSubjectId]: true });
      const ids = subjectLevels[teacherSubjectId] || [];
      await TeacherService.saveTeacherSubjectLevels(teacherSubjectId, ids);
      showToast("Niveaux mis à jour pour cette matière.");
      await loadData();
    } catch (err) {
      showToast(err.response?.data?.message || "Erreur de mise à jour des niveaux", "error");
    } finally {
      setSavingLevels({ ...savingLevels, [teacherSubjectId]: false });
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-700 rounded-full animate-spin" />
        <p className="text-xs text-slate-500">Chargement de vos matières et niveaux...</p>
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
        <h3 className="text-lg font-bold font-outfit">Mes Matières & Niveaux d'enseignement</h3>
        <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
          Déclarez les matières que vous maîtrisez et associez-les aux niveaux scolaires correspondants.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        {/* Step 1: Subjects Declaration */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
          <div>
            <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider block">Étape 1</span>
            <h4 className="text-sm font-bold font-outfit mt-1">Déclarer mes matières</h4>
            <p className="text-[10px] text-slate-400 mt-0.5">Sélectionnez les matières que vous souhaitez dispenser.</p>
          </div>

          <div className="space-y-3">
            {availableSubjects.map((sub) => {
              const isChecked = selectedSubjectIds.includes(sub.id);
              return (
                <div
                  key={sub.id}
                  onClick={() => handleSubjectCheckbox(sub.id)}
                  className={`flex items-center gap-3 p-3 border rounded-xl cursor-pointer transition-all ${
                    isChecked
                      ? "border-blue-500 bg-blue-500/5"
                      : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    readOnly
                    className="w-4 h-4 rounded text-blue-700 focus:ring-blue-500/20"
                  />
                  <div>
                    <p className="text-xs font-bold">{sub.name}</p>
                    <p className="text-[10px] text-slate-400 truncate max-w-[200px] mt-0.5">{sub.description}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={handleSaveSubjects}
            disabled={savingSubjects}
            className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
          >
            {savingSubjects ? (
              <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              "Enregistrer les matières"
            )}
          </button>
        </div>

        {/* Step 2: Levels Mapping per Subject */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-100/50 dark:bg-slate-900/30 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl">
            <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider block">Étape 2</span>
            <h4 className="text-sm font-bold font-outfit mt-1">Déclarer les niveaux par matière</h4>
            <p className="text-[10px] text-slate-400 mt-0.5">Associez un ou plusieurs niveaux scolaires à chaque matière déclarée.</p>
          </div>

          {teacherSubjects.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-2xl text-center">
              <p className="text-xs text-slate-400">Veuillez d'abord déclarer et enregistrer vos matières à l'étape 1.</p>
            </div>
          ) : (
            teacherSubjects.map((sub) => {
              const currentLevels = subjectLevels[sub.id] || [];
              return (
                <div
                  key={sub.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4"
                >
                  <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3">
                    <h5 className="text-xs font-bold">{sub.subject.name}</h5>
                    <span className="text-[9px] font-semibold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500">
                      {currentLevels.length} niveau(x) sélectionné(s)
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {availableLevels.map((lvl) => {
                      const isChecked = currentLevels.includes(lvl.id);
                      return (
                        <div
                          key={lvl.id}
                          onClick={() => handleLevelCheckbox(sub.id, lvl.id)}
                          className={`p-3 border rounded-xl cursor-pointer flex items-center gap-2 transition-all ${
                            isChecked
                              ? "border-amber-500 bg-amber-500/5 text-amber-600 dark:text-amber-400"
                              : "border-slate-200 dark:border-slate-800 hover:border-slate-350"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            readOnly
                            className="w-3.5 h-3.5 text-amber-500 focus:ring-amber-500/20"
                          />
                          <span className="text-[11px] font-semibold">{lvl.name}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => handleSaveLevels(sub.id)}
                      disabled={savingLevels[sub.id]}
                      className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 font-semibold py-2 px-4 rounded-xl text-xs flex items-center gap-2"
                    >
                      {savingLevels[sub.id] ? (
                        <span className="inline-block w-3.5 h-3.5 border-2 border-slate-400 border-t-slate-800 rounded-full animate-spin" />
                      ) : (
                        "Mettre à jour les niveaux"
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
