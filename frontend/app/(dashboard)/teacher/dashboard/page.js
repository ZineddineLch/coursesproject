"use client";

import Link from "next/link";
import useAuthStore from "@/store/authStore";

export default function TeacherDashboardPage() {
  const { user } = useAuthStore();

  if (!user) return null;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-amber-500 to-amber-700 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <h3 className="text-xl font-bold font-outfit">Bonjour, Prof. {user.firstName}</h3>
        <p className="text-xs text-amber-100 mt-1 max-w-xl">
          Bienvenue dans votre espace enseignant. Déclarez vos matières, mettez à jour votre calendrier de disponibilités et suivez vos inscriptions.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Mes matières</span>
          <p className="text-2xl font-bold mt-1">2</p>
          <Link href="/teacher/subjects" className="text-[10px] text-blue-700 dark:text-blue-400 font-semibold hover:underline mt-2 inline-block">
            Gérer mes matières &rarr;
          </Link>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Disponibilités</span>
          <p className="text-2xl font-bold mt-1">3 créneaux</p>
          <Link href="/teacher/availability" className="text-[10px] text-blue-700 dark:text-blue-400 font-semibold hover:underline mt-2 inline-block">
            Gérer mon calendrier &rarr;
          </Link>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
          <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400">Élèves inscrits</span>
          <p className="text-2xl font-bold mt-1">0</p>
          <span className="text-[10px] text-slate-400 mt-2 inline-block">Aucun élève inscrit (Sprint 4)</span>
        </div>
      </div>

      {/* Core Setup Alert */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <h4 className="text-sm font-bold font-outfit mb-3">Séquence de configuration requise</h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
          Afin de commencer à dispenser des cours, vous devez configurer votre profil selon les étapes suivantes :
        </p>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-4 bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-xl">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Étape 1 : Déclarer les matières</span>
            <p className="text-[10px] text-slate-400">Sélectionnez les matières que vous souhaitez enseigner (ex: Mathématiques).</p>
            <Link href="/teacher/subjects" className="text-[10px] text-blue-700 hover:underline font-semibold mt-2 inline-block">Y aller &rarr;</Link>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-xl">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Étape 2 : Déclarer les niveaux</span>
            <p className="text-[10px] text-slate-400">Associez chaque matière à un niveau d'enseignement spécifique (ex: BAC).</p>
            <Link href="/teacher/profile" className="text-[10px] text-blue-700 hover:underline font-semibold mt-2 inline-block">Y aller &rarr;</Link>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-slate-950/20 border border-slate-100 dark:border-slate-850 rounded-xl">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Étape 3 : Indiquer vos créneaux</span>
            <p className="text-[10px] text-slate-400">Spécifiez vos plages horaires de disponibilité hebdomadaires pour les cours.</p>
            <Link href="/teacher/availability" className="text-[10px] text-blue-700 hover:underline font-semibold mt-2 inline-block">Y aller &rarr;</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
