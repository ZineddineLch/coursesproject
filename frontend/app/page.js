"use client";

import Link from "next/link";
import useTranslation from "@/hooks/useTranslation";

export default function Home() {
  const { t, locale, toggleLanguage } = useTranslation();
  const isRtl = locale === "ar";

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/70 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold bg-gradient-to-r from-blue-700 to-amber-500 bg-clip-text text-transparent font-outfit">
              Les Cours
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            <a href="#features" className="hover:text-blue-700 transition-colors">{t("features")}</a>
            <a href="#about" className="hover:text-blue-700 transition-colors">{t("ourMission")}</a>
            <a href="#roles" className="hover:text-blue-700 transition-colors">{t("roles")}</a>
          </nav>

          <div className="flex items-center gap-4">
            {/* Language Switch Button */}
            <button
              onClick={toggleLanguage}
              className="text-xs font-bold border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors flex items-center gap-1"
            >
              🌐 {locale === "fr" ? "العربية" : "Français"}
            </button>

            <Link
              href="/login"
              className="text-sm font-medium hover:text-blue-700 transition-colors px-4 py-2"
            >
              {t("connexion")}
            </Link>
            <Link
              href="/register/student"
              className="bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-all shadow-md shadow-blue-700/20"
            >
              {t("register")}
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative py-20 lg:py-32 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(30,58,138,0.06),transparent_45%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(245,158,11,0.04),transparent_40%)]" />
          
          <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 mb-6">
              {t("heroBadge")}
            </span>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight font-outfit mb-6 max-w-4xl mx-auto leading-tight">
              {locale === "fr" ? (
                <>
                  Nous rapprochons le savoir de chaque élève et ouvrons une classe{" "}
                  <span className="bg-gradient-to-r from-blue-700 to-amber-500 bg-clip-text text-transparent">
                    sans limites
                  </span>
                </>
              ) : (
                <>
                  نحن نقرب العلم لكل تلميذ ونفتح فصلاً تعليمياً{" "}
                  <span className="bg-gradient-to-r from-blue-700 to-amber-500 bg-clip-text text-transparent">
                    بدون حدود
                  </span>
                </>
              )}
            </h1>

            <p className="text-lg sm:text-xl text-slate-500 dark:text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              {t("heroDesc")}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                href="/register/student"
                className="w-full sm:w-auto bg-blue-700 hover:bg-blue-800 text-white font-semibold px-8 py-3.5 rounded-xl shadow-lg shadow-blue-700/30 transition-all hover:scale-[1.02]"
              >
                {t("ctaStudent")}
              </Link>
              <Link
                href="/register/teacher"
                className="w-full sm:w-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold px-8 py-3.5 rounded-xl transition-all hover:scale-[1.02]"
              >
                {t("ctaTeacher")}
              </Link>
            </div>
          </div>
        </section>

        {/* Real life challenges section (Fatima & Ahmed) */}
        <section id="about" className="py-20 bg-slate-100/50 dark:bg-slate-900/30 border-y border-slate-200 dark:border-slate-800">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold font-outfit mb-4">{t("whyTitle")}</h2>
              <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
                {t("whyDesc")}
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-10 max-w-5xl mx-auto">
              <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-150 dark:border-slate-800/80 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-bl-full" />
                <span className="text-sm font-semibold text-blue-700 dark:text-blue-400">{t("fatimaTitle")}</span>
                <h3 className="text-xl font-bold mt-2 mb-4">{t("fatimaSub")}</h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                  {t("fatimaDesc")}
                </p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-150 dark:border-slate-800/80 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-bl-full" />
                <span className="text-sm font-semibold text-amber-500">{t("ahmedTitle")}</span>
                <h3 className="text-xl font-bold mt-2 mb-4">{t("ahmedSub")}</h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                  {t("ahmedDesc")}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold font-outfit mb-4">{t("features")}</h2>
              <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
                {locale === "fr"
                  ? "Tout ce dont vous avez besoin pour un apprentissage performant et structuré."
                  : "كل ما تحتاجه لتعليم فعال ومنظم ومريح."}
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-500/30 dark:hover:border-blue-500/20 transition-all">
                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/50 rounded-xl flex items-center justify-center text-blue-700 dark:text-blue-400 mb-6 font-bold text-lg">
                  01
                </div>
                <h4 className="text-lg font-bold mb-2">
                  {locale === "fr" ? "Séances en direct" : "حصص مباشرة تفاعلية"}
                </h4>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                  {locale === "fr"
                    ? "Rejoignez des séances interactives en temps réel. Posez vos questions et échangez en direct avec vos professeurs."
                    : "انضم للحصص التفاعلية بالصوت والصورة في الوقت الفعلي. اطرح أسئلتك وتفاعل مباشرة مع الأساتذة."}
                </p>
              </div>

              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-500/30 dark:hover:border-blue-500/20 transition-all">
                <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/50 rounded-xl flex items-center justify-center text-amber-600 dark:text-amber-400 mb-6 font-bold text-lg">
                  02
                </div>
                <h4 className="text-lg font-bold mb-2">
                  {locale === "fr" ? "Rediffusions (Replays)" : "إعادات الدروس المسجلة"}
                </h4>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                  {locale === "fr"
                    ? "Un cours manqué ? Accédez gratuitement aux rediffusions si vous étiez inscrit, ou achetez uniquement le replay à un prix réduit."
                    : "هل فاتتك حصة ؟ يمكنك مشاهدة التسجيل الكامل مجانًا إن كنت مسجلاً بالبث المباشر، أو شراء التسجيل بسعر مخفض."}
                </p>
              </div>

              <div className="p-6 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-500/30 dark:hover:border-blue-500/20 transition-all">
                <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/50 rounded-xl flex items-center justify-center text-emerald-700 dark:text-emerald-400 mb-6 font-bold text-lg">
                  03
                </div>
                <h4 className="text-lg font-bold mb-2">
                  {locale === "fr" ? "Récompenses d'assiduité" : "جوائز المواظبة"}
                </h4>
                <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                  {locale === "fr"
                    ? "Progressez avec notre système de gamification. Assistez à 10 séances au cours du mois et obtenez une semaine d'accès gratuit."
                    : "تقدم في تحصيلك مع نظام الجوائز والتحفيز الخاص بنا. احضر 10 حصص خلال الشهر للحصول على أسبوع مجاني كامل."}
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 py-10 bg-white dark:bg-slate-950 text-slate-500 dark:text-slate-400 text-sm">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <span>&copy; {new Date().getFullYear()} Les Cours. Tous droits réservés.</span>
          <div className="flex items-center gap-6">
            <Link href="/login" className="hover:text-blue-700 transition-colors">Administration</Link>
            <a href="#" className="hover:text-blue-700 transition-colors">Mentions légales</a>
            <a href="#" className="hover:text-blue-700 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
