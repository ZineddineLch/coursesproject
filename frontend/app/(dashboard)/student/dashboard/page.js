"use client";

import Link from "next/link";
import useAuthStore from "@/store/authStore";

export default function StudentDashboardPage() {
  const { user } = useAuthStore();

  if (!user) return null;

  // Render defaults for student profiles
  const profile = user.studentProfile || { monthlySessionCount: 0, hasActiveReward: false };

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-700 to-amber-500 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <h3 className="text-xl font-bold font-outfit">Bonjour, {user.firstName}</h3>
        <p className="text-xs text-blue-100 mt-1 max-w-xl">
          Bienvenue dans votre espace élève. Recherchez des cours par matière, réservez des séances en direct ou rattrapez vos cours avec les rediffusions.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Gamification Progress Card */}
        <div className="md:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="text-sm font-bold font-outfit">Assiduité & Récompenses</h4>
              <p className="text-[10px] text-slate-400 mt-0.5">Suivez 10 séances ce mois-ci pour obtenir une semaine gratuite !</p>
            </div>
            <span className="text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full">
              Objectif mensuel
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span>Progression du mois</span>
              <span>{profile.monthlySessionCount} / 10 séances</span>
            </div>
            {/* Progress bar */}
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-amber-500 h-full transition-all duration-500"
                style={{ width: `${Math.min(profile.monthlySessionCount * 10, 100)}%` }}
              />
            </div>
          </div>

          <p className="text-[10px] text-slate-500">
            {profile.monthlySessionCount >= 10
              ? "Félicitations ! Vous avez débloqué votre semaine d'accès gratuit aux séances de la plateforme."
              : `Encore ${10 - profile.monthlySessionCount} séances pour obtenir votre récompense d'accès gratuit.`}
          </p>
        </div>

        {/* Quick Links Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold font-outfit mb-3">Rechercher des cours</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
              Explorez le catalogue de cours et trouvez des séances adaptées à votre niveau et emploi du temps.
            </p>
          </div>
          <Link
            href="/student/search"
            className="w-full bg-blue-750 hover:bg-blue-800 text-white font-semibold py-2.5 rounded-xl text-xs text-center block transition-colors"
          >
            Rechercher un cours &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
