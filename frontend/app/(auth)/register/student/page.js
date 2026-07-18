"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import useAuthStore from "@/store/authStore";

const studentSchema = z.object({
  firstName: z.string().min(2, "Le prénom doit contenir au moins 2 caractères"),
  lastName: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
  email: z.string().email("Veuillez entrer une adresse email valide"),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères"),
  phone: z
    .string()
    .regex(/^(\+213|0)(5|6|7)[0-9]{8}$/, "Veuillez entrer un numéro de téléphone algérien valide (ex: 0555123456)"),
});

export default function StudentRegisterPage() {
  const router = useRouter();
  const { registerStudent, error, clearError, isLoading } = useAuthStore();
  const [successMsg, setSuccessMsg] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(studentSchema),
  });

  useEffect(() => {
    clearError();
  }, []);

  const onSubmit = async (data) => {
    try {
      await registerStudent(data);
      setSuccessMsg("Votre compte élève a été créé avec succès ! Redirection vers la page de connexion...");
      setTimeout(() => {
        router.push("/login");
      }, 2000);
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
          <h2 className="text-xl font-bold">Inscription Élève</h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
            Créez votre compte pour commencer à apprendre
          </p>
        </div>

        {/* Error / Success alerts */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs">
            {successMsg}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Prénom
              </label>
              <input
                type="text"
                {...register("firstName")}
                className={`w-full px-4 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all ${
                  errors.firstName ? "border-red-500 focus:ring-red-500/10" : "border-slate-200 dark:border-slate-800"
                }`}
                placeholder="Fatima"
              />
              {errors.firstName && (
                <span className="text-[10px] text-red-500 mt-1 block">
                  {errors.firstName.message}
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Nom
              </label>
              <input
                type="text"
                {...register("lastName")}
                className={`w-full px-4 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all ${
                  errors.lastName ? "border-red-500 focus:ring-red-500/10" : "border-slate-200 dark:border-slate-800"
                }`}
                placeholder="Dahmani"
              />
              {errors.lastName && (
                <span className="text-[10px] text-red-500 mt-1 block">
                  {errors.lastName.message}
                </span>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Numéro de téléphone
            </label>
            <input
              type="text"
              {...register("phone")}
              className={`w-full px-4 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all ${
                errors.phone ? "border-red-500 focus:ring-red-500/10" : "border-slate-200 dark:border-slate-800"
              }`}
              placeholder="0555123456"
            />
            {errors.phone && (
              <span className="text-[10px] text-red-500 mt-1 block">
                {errors.phone.message}
              </span>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Adresse Email
            </label>
            <input
              type="email"
              {...register("email")}
              className={`w-full px-4 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all ${
                errors.email ? "border-red-500 focus:ring-red-500/10" : "border-slate-200 dark:border-slate-800"
              }`}
              placeholder="fatima@exemple.com"
            />
            {errors.email && (
              <span className="text-[10px] text-red-500 mt-1 block">
                {errors.email.message}
              </span>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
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
              <span className="text-[10px] text-red-500 mt-1 block">
                {errors.password.message}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-3 rounded-xl transition-all shadow-md shadow-blue-700/20 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2 mt-2"
          >
            {isLoading ? (
              <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              "S'inscrire"
            )}
          </button>
        </form>

        {/* Login redirect */}
        <div className="mt-8 text-center border-t border-slate-100 dark:border-slate-800 pt-6">
          <p className="text-slate-500 dark:text-slate-400 text-xs">
            Déjà inscrit ?{" "}
            <Link href="/login" className="text-xs text-blue-700 hover:underline font-semibold">
              Se connecter
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
