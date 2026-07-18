"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import useAuthStore from "@/store/authStore";

const teacherSchema = z.object({
  firstName: z.string().min(2, "Le prénom doit contenir au moins 2 caractères"),
  lastName: z.string().min(2, "Le nom doit contenir au moins 2 caractères"),
  email: z.string().email("Veuillez entrer une adresse email valide"),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères"),
  phone: z
    .string()
    .regex(/^(\+213|0)(5|6|7)[0-9]{8}$/, "Veuillez entrer un numéro de téléphone algérien valide (ex: 0555123456)"),
  bio: z.string().max(1000, "La biographie ne peut pas dépasser 1000 caractères").optional(),
});

export default function TeacherRegisterPage() {
  const router = useRouter();
  const { registerTeacher, error, clearError, isLoading } = useAuthStore();
  const [successMsg, setSuccessMsg] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [fileError, setFileError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(teacherSchema),
  });

  useEffect(() => {
    clearError();
  }, []);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Check if files are selected
    if (files.length === 0) {
      setSelectedFiles([]);
      setFileError("Veuillez joindre au moins un document justificatif.");
      return;
    }

    // Validate file extensions and size (10MB max)
    const allowedExtensions = ["pdf", "png", "jpg", "jpeg"];
    const maxSize = 10 * 1024 * 1024; // 10MB
    
    for (let file of files) {
      const ext = file.name.split(".").pop().toLowerCase();
      if (!allowedExtensions.includes(ext)) {
        setFileError("Seuls les formats PDF, PNG, JPG et JPEG sont autorisés.");
        return;
      }
      if (file.size > maxSize) {
        setFileError("La taille de chaque fichier ne doit pas dépasser 10 Mo.");
        return;
      }
    }

    setFileError("");
    setSelectedFiles(files);
  };

  const onSubmit = async (data) => {
    if (selectedFiles.length === 0) {
      setFileError("Veuillez déposer au moins un justificatif (diplôme, CV, certificat).");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("email", data.email);
      formData.append("password", data.password);
      formData.append("firstName", data.firstName);
      formData.append("lastName", data.lastName);
      formData.append("phone", data.phone);
      if (data.bio) formData.append("bio", data.bio);
      
      // Append files
      selectedFiles.forEach((file) => {
        formData.append("documents", file);
      });

      await registerTeacher(formData);
      setSuccessMsg("Candidature soumise ! Votre dossier est en cours d'examen par l'administrateur. Vous serez redirigé...");
      setTimeout(() => {
        router.push("/login");
      }, 3000);
    } catch (err) {
      // Error handled by store
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-6 py-12">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 shadow-xl shadow-slate-100 dark:shadow-none">
        
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block text-2xl font-bold bg-gradient-to-r from-blue-700 to-amber-500 bg-clip-text text-transparent font-outfit mb-3">
            Les Cours
          </Link>
          <h2 className="text-xl font-bold">Devenir Enseignant</h2>
          <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
            Créez votre profil de candidature et déposez vos justificatifs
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
                placeholder="Ahmed"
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
                placeholder="Mansouri"
              />
              {errors.lastName && (
                <span className="text-[10px] text-red-500 mt-1 block">
                  {errors.lastName.message}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Téléphone
              </label>
              <input
                type="text"
                {...register("phone")}
                className={`w-full px-4 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all ${
                  errors.phone ? "border-red-500 focus:ring-red-500/10" : "border-slate-200 dark:border-slate-800"
                }`}
                placeholder="0555987654"
              />
              {errors.phone && (
                <span className="text-[10px] text-red-500 mt-1 block">
                  {errors.phone.message}
                </span>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Email
              </label>
              <input
                type="email"
                {...register("email")}
                className={`w-full px-4 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all ${
                  errors.email ? "border-red-500 focus:ring-red-500/10" : "border-slate-200 dark:border-slate-800"
                }`}
                placeholder="ahmed@exemple.com"
              />
              {errors.email && (
                <span className="text-[10px] text-red-500 mt-1 block">
                  {errors.email.message}
                </span>
              )}
            </div>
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

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Biographie & Expérience
            </label>
            <textarea
              {...register("bio")}
              rows={3}
              className={`w-full px-4 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-950 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm transition-all ${
                errors.bio ? "border-red-500 focus:ring-red-500/10" : "border-slate-200 dark:border-slate-800"
              }`}
              placeholder="Décrivez votre parcours d'enseignement et vos qualifications..."
            />
            {errors.bio && (
              <span className="text-[10px] text-red-500 mt-1 block">
                {errors.bio.message}
              </span>
            )}
          </div>

          {/* File Upload Field */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Dossier de candidature (Diplômes, Justificatifs) *
            </label>
            <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-4 text-center cursor-pointer hover:border-amber-500/40 transition-colors bg-slate-50 dark:bg-slate-950">
              <input
                type="file"
                multiple
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
                accept=".pdf,.png,.jpg,.jpeg"
              />
              <label htmlFor="file-upload" className="cursor-pointer block">
                <span className="text-xs text-slate-500 dark:text-slate-400 block font-medium">
                  {selectedFiles.length > 0
                    ? `${selectedFiles.length} fichier(s) sélectionné(s)`
                    : "Cliquez pour téléverser vos documents"}
                </span>
                <span className="text-[10px] text-slate-400 block mt-1">
                  Formats supportés : PDF, PNG, JPG, JPEG (Max 10 Mo par fichier)
                </span>
              </label>
            </div>
            {selectedFiles.length > 0 && (
              <ul className="mt-2 text-[10px] text-slate-500 dark:text-slate-400 list-disc list-inside">
                {selectedFiles.map((file, idx) => (
                  <li key={idx} className="truncate">{file.name}</li>
                ))}
              </ul>
            )}
            {fileError && (
              <span className="text-[10px] text-red-500 mt-1 block">
                {fileError}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold py-3 rounded-xl transition-all shadow-md shadow-amber-500/20 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2 mt-4"
          >
            {isLoading ? (
              <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              "Soumettre ma candidature"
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
