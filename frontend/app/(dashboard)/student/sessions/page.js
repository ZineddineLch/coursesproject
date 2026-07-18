"use client";

import { useEffect, useState } from "react";
import EnrollmentService from "@/services/enrollment.service";
import PaymentService from "@/services/payment.service";

export default function StudentSessionsPage() {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Checkout modal states
  const [payingEnrollment, setPayingEnrollment] = useState(null);
  const [cardNumber, setCardNumber] = useState("");
  const [cvv, setCvv] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  // Mock live room state
  const [activeRoom, setActiveRoom] = useState(null);

  const [toast, setToast] = useState({ message: "", type: "" });

  const loadEnrollments = async () => {
    try {
      setLoading(true);
      const data = await EnrollmentService.getStudentEnrollments();
      setEnrollments(data);
    } catch (err) {
      showToast("Échec de chargement des inscriptions.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEnrollments();
  }, []);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "" }), 3000);
  };

  const handleOpenCheckout = (enrollment) => {
    setPayingEnrollment(enrollment);
    setCardNumber("");
    setCvv("");
  };

  const handleCloseCheckout = () => {
    setPayingEnrollment(null);
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!payingEnrollment) return;

    if (cardNumber.length < 16 || cvv.length < 3) {
      showToast("Veuillez saisir un numéro de carte valide à 16 chiffres et un code CVV à 3 chiffres.", "error");
      return;
    }

    try {
      setCheckoutLoading(true);
      await PaymentService.payForSession(payingEnrollment.id, cardNumber, cvv);
      showToast("Paiement effectué avec succès ! Votre place est confirmée.");
      handleCloseCheckout();
      await loadEnrollments();
    } catch (err) {
      showToast(err.response?.data?.message || "Erreur de paiement.", "error");
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handleJoinRoom = (session) => {
    setActiveRoom(session);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-700 rounded-full animate-spin" />
        <p className="text-xs text-slate-500">Chargement de vos inscriptions...</p>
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
        <h3 className="text-lg font-bold font-outfit">Mes Séances de soutien</h3>
        <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
          Suivez l'état de vos demandes, payez vos séances acceptées et accédez aux classes virtuelles en direct.
        </p>
      </div>

      {activeRoom && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-6 space-y-4">
          <div className="flex justify-between items-start">
            <div>
              <h4 className="text-xs font-bold text-emerald-700 dark:text-emerald-400">Classe virtuelle active</h4>
              <p className="text-[11px] font-semibold mt-1">
                Sujet : {activeRoom.publication?.topic || "Cours"} &bull; Matière : {activeRoom.subject.name}
              </p>
            </div>
            <button
              onClick={() => setActiveRoom(null)}
              className="text-xs text-emerald-600 hover:text-emerald-800 font-bold"
            >
              Quitter la classe
            </button>
          </div>
          <div className="aspect-video w-full max-w-xl bg-slate-900 rounded-xl flex items-center justify-center text-slate-200 border border-emerald-500/30 flex-col gap-2 relative overflow-hidden">
            <span className="text-xl">🎥</span>
            <p className="text-xs font-bold font-outfit">Flux vidéo interactif Les Cours</p>
            <p className="text-[9px] text-slate-500">Connexion établie avec le professeur {activeRoom.teacherProfile.user.firstName}</p>
          </div>
        </div>
      )}

      {/* Enrollments lists */}
      <div className="space-y-4">
        {enrollments.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 rounded-2xl text-center">
            <p className="text-xs text-slate-400">Vous ne vous êtes inscrit à aucune séance pour le moment.</p>
          </div>
        ) : (
          enrollments.map((req) => (
            <div
              key={req.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div>
                <div className="flex flex-wrap gap-2 items-center">
                  <h4 className="text-xs font-bold text-slate-850 dark:text-slate-100">
                    {req.session.publication?.topic || "Séance sans titre"}
                  </h4>
                  <span className="text-[8px] font-bold bg-blue-500/10 text-blue-700 dark:text-blue-400 px-1.5 py-0.5 rounded">
                    {req.session.subject.name}
                  </span>
                  <span className="text-[8px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 px-1.5 py-0.5 rounded">
                    {req.session.level.name}
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  👨‍🏫 Enseignant : {req.session.teacherProfile.user.firstName} {req.session.teacherProfile.user.lastName} &bull; 📅 {new Date(req.session.scheduledAt).toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-4 self-end sm:self-center">
                {req.status === "PENDING" && (
                  <span className="text-[10px] font-semibold text-slate-500 bg-slate-50 dark:bg-slate-850 border border-slate-150 dark:border-slate-800 px-3 py-1.5 rounded-xl">
                    ⏳ En attente de validation
                  </span>
                )}

                {req.status === "REJECTED" && (
                  <span className="text-[10px] font-semibold text-red-500 bg-red-500/5 border border-red-500/10 px-3 py-1.5 rounded-xl">
                    ❌ Demande refusée
                  </span>
                )}

                {req.status === "ACCEPTED" && (
                  <button
                    onClick={() => handleOpenCheckout(req)}
                    className="bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2 px-4 rounded-xl text-xs transition-colors shadow-sm"
                  >
                    💳 Payer le cours ({req.session.publication?.livePrice || 0} DA)
                  </button>
                )}

                {req.status === "CONFIRMED" && (
                  <button
                    onClick={() => handleJoinRoom(req.session)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-4 rounded-xl text-xs transition-colors shadow-sm"
                  >
                    🎥 Rejoindre le direct
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Checkout Modal */}
      {payingEnrollment && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl relative">
            <h4 className="text-sm font-bold font-outfit border-b border-slate-100 dark:border-slate-850 pb-3 mb-4">
              Paiement Sécurisé (Simulation Algérie)
            </h4>

            <div className="mb-4 text-xs bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-850 space-y-1">
              <p><span className="text-slate-400">Cours :</span> <span className="font-bold">{payingEnrollment.session.publication?.topic}</span></p>
              <p><span className="text-slate-400">Montant :</span> <span className="font-bold text-blue-700 dark:text-blue-400">{payingEnrollment.session.publication?.livePrice} DA</span></p>
            </div>

            <form onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Numéro de carte CIB / EDAHABIA (16 chiffres)
                </label>
                <input
                  type="text"
                  maxLength="16"
                  pattern="[0-9]{16}"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ""))}
                  className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-blue-500 text-xs transition-colors"
                  placeholder="6022 1234 5678 9012"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Code de sécurité CVV (3 chiffres)
                </label>
                <input
                  type="password"
                  maxLength="3"
                  pattern="[0-9]{3}"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, ""))}
                  className="w-24 px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-blue-500 text-xs transition-colors"
                  placeholder="123"
                  required
                />
              </div>

              <div className="flex gap-4 pt-2">
                <button
                  type="submit"
                  disabled={checkoutLoading}
                  className="flex-1 bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
                >
                  {checkoutLoading ? (
                    <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    "Valider le paiement"
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleCloseCheckout}
                  disabled={checkoutLoading}
                  className="flex-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-600 dark:text-slate-400 font-semibold py-2.5 rounded-xl text-xs transition-colors"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
