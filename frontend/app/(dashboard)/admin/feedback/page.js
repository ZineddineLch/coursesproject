"use client";

import { useEffect, useState } from "react";
import StatisticsService from "@/services/statistics.service";

export default function AdminFeedbackPage() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await StatisticsService.getFeedbacks();
        setFeedbacks(data);
      } catch (err) {
        console.error("Failed to load feedbacks:", err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={i < rating ? "text-amber-400" : "text-slate-300 dark:text-slate-700"}>★</span>
    ));
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-700 rounded-full animate-spin" />
        <p className="text-xs text-slate-500">Chargement des commentaires élèves...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-lg font-bold font-outfit">Commentaires et Évaluations des Élèves</h3>
        <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
          Consultez les retours d'expérience soumis par les élèves après leurs séances de cours.
        </p>
      </div>

      {feedbacks.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 rounded-2xl text-center">
          <p className="text-xs text-slate-400">Aucun commentaire reçu pour le moment.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {feedbacks.map((fb) => (
            <div key={fb.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
              {/* Star Rating */}
              <div className="flex items-center gap-1 text-sm">
                {renderStars(fb.rating)}
                <span className="text-[10px] text-slate-400 ml-2">{fb.rating}/5</span>
              </div>

              {/* Comment */}
              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic">
                &ldquo;{fb.comment}&rdquo;
              </p>

              {/* Metadata */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-1 text-[10px] text-slate-400">
                <p>👤 <span className="font-semibold text-slate-600 dark:text-slate-300">
                  {fb.studentProfile.user.firstName} {fb.studentProfile.user.lastName}
                </span></p>
                <p>📚 {fb.session.subject.name} &bull; {fb.session.level.name}</p>
                <p>👨‍🏫 Prof. {fb.session.teacherProfile.user.firstName} {fb.session.teacherProfile.user.lastName}</p>
                <p>📅 {new Date(fb.submittedAt).toLocaleDateString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
