"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import useAuthStore from "@/store/authStore";

const loginSchema = z.object({
  email: z.string().email("Veuillez entrer une adresse email valide"),
  password: z.string().min(1, "Le mot de passe est requis"),
});

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, user, error, clearError, isLoading, isAuthenticated } = useAuthStore();
  const [successMsg, setSuccessMsg] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const sessionExpired = searchParams.get("sessionExpired");

  useEffect(() => {
    clearError();
    // Redirect if already logged in and authenticated
    if (isAuthenticated && user) {
      redirectUser(user.role);
    }
  }, [isAuthenticated, user]);

  const redirectUser = (role) => {
    if (role === "ADMIN") {
      router.push("/admin/dashboard");
    } else if (role === "TEACHER") {
      router.push("/teacher/dashboard");
    } else {
      router.push("/student/dashboard");
    }
  };

  const onSubmit = async (data) => {
    try {
      const loggedUser = await login(data.email, data.password);
      setSuccessMsg("Connexion réussie ! Redirection...");
      setTimeout(() => {
        redirectUser(loggedUser.role);
      }, 1000);
    } catch (err) {
      // Error handled by store
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-6 py-12">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-xl shadow-slate-100 dark:shadow-none">
        
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block text-2xl font-bold bg-gradient-to-r from-blue-700 to-amber-500 bg-clip-text text-transparent font-outfit mb-3">
            Les Cours
          </Link>
          <h2 className="text-xl font-bold">Bienvenue à nouveau</h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
            Connectez-vous pour accéder à vos cours de soutien
          </p>
        </div>

        {/* Success / Warning Alerts */}
        {sessionExpired && !error && (
          <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs">
            Votre session a expiré. Veuillez vous reconnecter.
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs whitespace-pre-line">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs">
            {successMsg}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Adresse Email
            </label>
            <input
              type="email"
              {...register("email")}
              className={`w-full px-4 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all ${
                errors.email ? "border-red-500 focus:ring-red-500/10" : "border-slate-200 dark:border-slate-800"
              }`}
              placeholder="votre.email@exemple.com"
            />
            {errors.email && (
              <span className="text-[11px] text-red-500 mt-1 block">
                {errors.email.message}
              </span>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Mot de passe
            </label>
            <input
              type="password"
              {...register("password")}
              className={`w-full px-4 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all ${
                errors.password ? "border-red-500 focus:ring-red-500/10" : "border-slate-200 dark:border-slate-800"
              }`}
              placeholder="••••••••"
            />
            {errors.password && (
              <span className="text-[11px] text-red-500 mt-1 block">
                {errors.password.message}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-3 rounded-xl transition-all shadow-md shadow-blue-700/20 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              "Se connecter"
            )}
          </button>
        </form>

        {/* Registration Links */}
        <div className="mt-8 text-center border-t border-slate-100 dark:border-slate-800 pt-6">
          <p className="text-slate-500 dark:text-slate-400 text-xs">
            Pas encore de compte ? S'inscrire en tant qu'
          </p>
          <div className="flex justify-center gap-4 mt-2">
            <Link
              href="/register/student"
              className="text-xs text-blue-700 hover:underline font-semibold"
            >
              Élève
            </Link>
            <span className="text-slate-300 dark:text-slate-800">|</span>
            <Link
              href="/register/teacher"
              className="text-xs text-amber-600 hover:underline font-semibold"
            >
              Enseignant
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
