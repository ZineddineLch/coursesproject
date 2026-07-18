"use client";

import { useEffect, useState } from "react";
import SessionService from "@/services/session.service";

export default function TeacherPublicationsPage() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Publication form states
  const [publishingSession, setPublishingSession] = useState(null);
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const [livePrice, setLivePrice] = useState("");
  const [replayPrice, setReplayPrice] = useState("");

  // Cancellation form states
  const [cancellingSession, setCancellingSession] = useState(null);
  const [cancelReason, setCancelReason] = useState("");

  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "" });

  const loadSessions = async () => {
    try {
      setLoading(true);
      const data = await SessionService.getTeacherScheduledSessions();
      setSessions(data);
    } catch (err) {
      showToast("Échec du chargement des séances.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: "", type: "" }), 3000);
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!publishingSession) return;
    if (!topic || !description || !livePrice || !replayPrice) {
      showToast("Veuillez remplir tous les champs du formulaire de publication.", "error");
      return;
    }

    try {
      setActionLoading(true);
      await SessionService.publishAnnouncement({
        sessionId: publishingSession.id,
        topic,
        description,
        livePrice: parseFloat(livePrice),
        replayPrice: parseFloat(replayPrice),
      });
      showToast("Cours publié avec succès sur la plateforme !");
      setPublishingSession(null);
      setTopic("");
      setDescription("");
      setLivePrice("");
      setReplayPrice("");
      await loadSessions();
    } catch (err) {
      showToast(err.response?.data?.message || "Erreur de publication", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelRequest = async (e) => {
    e.preventDefault();
    if (!cancellingSession) return;
    if (!cancelReason.trim()) {
      showToast("Veuillez indiquer un motif d'annulation.", "error");
      return;
    }

    try {
      setActionLoading(true);
      await SessionService.requestCancellation(cancellingSession.id, cancelReason);
      showToast("Demande d'annulation soumise à l'administrateur.");
      setCancellingSession(null);
      setCancelReason("");
      await loadSessions();
    } catch (err) {
      showToast(err.response?.data?.message || "Erreur de demande d'annulation", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const startPublishing = (session) => {
    setPublishingSession(session);
    setCancellingSession(null);
  };

  const startCancelling = (session) => {
    setCancellingSession(session);
    setPublishingSession(null);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <span className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-700 rounded-full animate-spin" />
        <p className="text-xs text-slate-500">Chargement de vos séances...</p>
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
        <h3 className="text-lg font-bold font-outfit">Mes Publications de cours</h3>
        <p className="text-slate-500 dark:text-slate-400 text-xs mt-0.5">
          Publiez les détails de vos cours planifiés (sujets, tarifs live/replay) pour les rendre accessibles aux élèves, ou demandez des annulations.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8 items-start">
        {/* Main Sessions List */}
        <div className="lg:col-span-2 space-y-4">
          {sessions.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-2xl text-center">
              <p className="text-xs text-slate-400">Aucune séance n'est planifiée par l'administration.</p>
            </div>
          ) : (
            sessions.map((session) => {
              const hasPendingCancel = session.cancellationRequests.some((r) => r.status === "PENDING");
              return (
                <div
                  key={session.id}
                  className={`bg-white dark:bg-slate-900 border p-5 rounded-2xl space-y-4 shadow-sm ${
                    publishingSession?.id === session.id || cancellingSession?.id === session.id
                      ? "border-blue-700 ring-2 ring-blue-500/10"
                      : "border-slate-200 dark:border-slate-800"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100">
                        {session.subject.name} &bull; {session.level.name}
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-1">
                        📅 {new Date(session.scheduledAt).toLocaleString()} &bull; ⏱️ {session.durationMinutes} min
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {session.status === "PUBLISHED" && (
                        <span className="text-[9px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 rounded-full">
                          Publié
                        </span>
                      )}
                      {session.status === "SCHEDULED" && (
                        <span className="text-[9px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded-full">
                          Non publié
                        </span>
                      )}
                      {session.status === "CANCELLED" && (
                        <span className="text-[9px] font-bold bg-red-500/10 text-red-600 dark:text-red-400 px-2 py-0.5 rounded-full">
                          Annulé
                        </span>
                      )}
                      {hasPendingCancel && (
                        <span className="text-[9px] font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-full">
                          Annulation en cours
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Render details if session is published */}
                  {session.status === "PUBLISHED" && session.publication && (
                    <div className="bg-slate-50 dark:bg-slate-950/20 p-4 border border-slate-100 dark:border-slate-850 rounded-xl space-y-2 text-xs">
                      <p className="font-bold">{session.publication.topic}</p>
                      <p className="text-slate-500 dark:text-slate-400 text-[10px] leading-relaxed">
                        {session.publication.description}
                      </p>
                      <div className="flex gap-4 text-[10px] font-semibold pt-1">
                        <span>Live : <span className="text-blue-700 dark:text-blue-400">{session.publication.livePrice} DA</span></span>
                        <span>Replay : <span className="text-amber-600 dark:text-amber-400">{session.publication.replayPrice} DA</span></span>
                      </div>
                    </div>
                  )}

                  {/* Action row */}
                  {session.status !== "CANCELLED" && (
                    <div className="flex gap-3 pt-2">
                      {session.status === "SCHEDULED" && (
                        <button
                          onClick={() => startPublishing(session)}
                          className="bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2 px-4 rounded-xl text-[10px] transition-colors"
                        >
                          Publier l'annonce
                        </button>
                      )}
                      {!hasPendingCancel && (
                        <button
                          onClick={() => startCancelling(session)}
                          className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-red-500 font-semibold py-2 px-4 rounded-xl text-[10px] transition-colors"
                        >
                          Demander l'annulation
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Side Panel Form */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm min-h-[300px]">
          {publishingSession ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h4 className="text-xs font-bold font-outfit">Publier le cours</h4>
                <button onClick={() => setPublishingSession(null)} className="text-xs text-slate-400">&times;</button>
              </div>

              <form onSubmit={handlePublish} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Thème / Sujet du cours
                  </label>
                  <input
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-blue-500 text-xs transition-colors"
                    placeholder="ex: Calcul des limites de suites"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Description du cours
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-blue-500 text-xs transition-colors"
                    placeholder="Détails du programme et prérequis..."
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Tarif Live (DA)
                    </label>
                    <input
                      type="number"
                      value={livePrice}
                      onChange={(e) => setLivePrice(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-blue-500 text-xs transition-colors"
                      placeholder="1200"
                      min="0"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                      Tarif Replay (DA)
                    </label>
                    <input
                      type="number"
                      value={replayPrice}
                      onChange={(e) => setReplayPrice(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-blue-500 text-xs transition-colors"
                      placeholder="600"
                      min="0"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={actionLoading}
                  className="w-full bg-blue-700 hover:bg-blue-800 text-white font-semibold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
                >
                  {actionLoading ? (
                    <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    "Publier et annoncer"
                  )}
                </button>
              </form>
            </div>
          ) : cancellingSession ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h4 className="text-xs font-bold font-outfit text-red-500">Demander l'annulation</h4>
                <button onClick={() => setCancellingSession(null)} className="text-xs text-slate-400">&times;</button>
              </div>

              <form onSubmit={handleCancelRequest} className="space-y-4">
                <p className="text-[10px] text-slate-450 leading-relaxed bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-850">
                  Votre demande d'annulation sera transmise à l'administrateur pour approbation. Indiquez le motif impérieux de cette demande.
                </p>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Motif de l'annulation *
                  </label>
                  <textarea
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 focus:outline-none focus:border-red-500 text-xs transition-colors"
                    placeholder="Indiquez la raison (ex: Problème de connexion, empêchement médical)..."
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={actionLoading}
                  className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-2.5 rounded-xl text-xs transition-colors flex items-center justify-center gap-2"
                >
                  {actionLoading ? (
                    <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    "Envoyer la demande"
                  )}
                </button>
              </form>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <span className="text-3xl mb-3">📢</span>
              <p className="text-xs text-slate-400 font-medium">Sélectionnez "Publier l'annonce" ou "Demander l'annulation" sur une séance pour agir.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
