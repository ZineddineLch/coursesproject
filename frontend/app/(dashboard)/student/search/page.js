"use client";

import { useEffect, useState } from "react";
import EnrollmentService from "@/services/enrollment.service";
import TeacherService from "@/services/teacher.service";

export default function StudentSearchPage() {
  const [courses, setCourses] = useState([]);
  const [availableSubjects, setAvailableSubjects] = useState([]);
  const [availableLevels, setAvailableLevels] = useState([]);

  // Search filter states
  const [topic, setTopic] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [levelId, setLevelId] = useState("");

  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState({});
  const [toast, setToast] = useState({ message: "", type: "" });

  const loadFilters = async () => {
    try {
      // Load subjects and levels from available catalog
      const [allSubjs, allLvls] = await Promise.all([
        TeacherService.getAvailableSubjects(),
        TeacherService.getAvailableLevels(),
      ]);
      setAvailableSubjects(allSubjs);
      setAvailableLevels(allLvls);
    } catch (err) {
      console.error("Failed to load search catalog:", err);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const data = await EnrollmentService.searchCourses({
        topic: topic || undefined,
        subjectId: subjectId || undefined,
        levelId: levelId || undefined,
      });
      setCourses(data);
    } catch (err) {
      showToast("Échec du chargement des cours.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFilters();
    handleSearch();
  }, []);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "" }), 3000);
  };

  const handleRequestBooking = async (sessionId) => {
    try {
      setBookingLoading({ ...bookingLoading, [sessionId]: true });
      await EnrollmentService.requestEnrollment(sessionId, "LIVE");
      showToast("Demande d'inscription envoyée avec succès au professeur !");
      handleSearch();
    } catch (err) {
      showToast(err.response?.data?.message || "Erreur d'inscription.", "error");
    } finally {
      setBookingLoading({ ...bookingLoading, [sessionId]: false });
    }
  };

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
        <h3 className="text-lg font-bold font-outfit">Rechercher et Réserver un cours</h3>
        <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
          Trouvez les séances de soutien scolaire publiées par nos enseignants qualifiés.
        </p>
      </div>

      {/* Filter panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch();
          }}
          className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end"
        >
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Rechercher par thème / mot-clé
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-blue-500 text-xs transition-colors"
              placeholder="ex: Algèbre, mécanique, limites..."
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Matière
            </label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-blue-500 text-xs transition-colors"
            >
              <option value="">Toutes les matières</option>
              {availableSubjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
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
              className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-blue-500 text-xs transition-colors"
            >
              <option value="">Tous les niveaux</option>
              {availableLevels.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="sm:col-start-4 w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
          >
            Rechercher
          </button>
        </form>
      </div>

      {/* Courses Grid */}
      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="h-44 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl animate-pulse" />
          <div className="h-44 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl animate-pulse" />
        </div>
      ) : courses.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 rounded-2xl text-center">
          <p className="text-xs text-slate-400">Aucun cours disponible correspondant à vos critères.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((pub) => (
            <div
              key={pub.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <span className="text-[9px] font-bold bg-blue-500/10 text-blue-700 dark:text-blue-400 px-2 py-0.5 rounded-full">
                    {pub.session.subject.name}
                  </span>
                  <span className="text-[9px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full">
                    {pub.session.level.name}
                  </span>
                </div>

                <div>
                  <h4 className="text-xs font-bold leading-snug">{pub.topic}</h4>
                  <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {pub.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 text-[10px] text-slate-500 space-y-1">
                  <p>👨‍🏫 Enseignant : <span className="font-semibold">{pub.session.teacherProfile.user.firstName} {pub.session.teacherProfile.user.lastName}</span></p>
                  <p>📅 Date : <span className="font-semibold">{new Date(pub.session.scheduledAt).toLocaleString()}</span></p>
                  <p>💰 Tarif Live : <span className="font-bold text-blue-700 dark:text-blue-400">{pub.livePrice} DA</span></p>
                </div>
              </div>

              <div className="mt-5">
                <button
                  onClick={() => handleRequestBooking(pub.sessionId)}
                  disabled={bookingLoading[pub.sessionId]}
                  className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
                >
                  {bookingLoading[pub.sessionId] ? (
                    <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    "Demander l'inscription"
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
