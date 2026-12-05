"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, ArrowLeft, BookOpen, Check, CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Clock3, Compass, Flag, GraduationCap, Home, Languages, LayoutGrid, Menu, Pause, Play, RotateCcw, Search, Milestone, ShieldCheck, Sparkles, SquareParking, Target, TrafficCone, TrendingUp, Trophy, Volume2, X, XCircle, Zap } from "lucide-react";
import { categories, getOptions, scenarios, signs, type Category, type Language, type Scenario as ScenarioType, type Sign } from "@/lib/curriculum";
import { PASS_SCORE } from "@/lib/exams";
import ExamPrep from "@/components/ExamPrep";

const RoadScene3D = dynamic(() => import("@/components/RoadScene3D"), {
  ssr: false,
  loading: () => <div className="scene-loading"><span className="scene-spinner" /></div>,
});

type View = "dashboard" | "courses" | "signs" | "quiz" | "scenario" | "progress" | "exam";
type Progress = { completedSigns: string[]; completedScenarios: string[]; correctAnswers: number; totalAnswers: number };
const emptyProgress: Progress = { completedSigns: [], completedScenarios: [], correctAnswers: 0, totalAnswers: 0 };
const countLevel = (level: number) => scenarios.filter(s => s.level === level).length;
/** Rotating start offset so each new "examen blanc" run shows a different set of signs. */
let examStartCursor = 0;
const nextExamStart = () => { examStartCursor = (examStartCursor + 37) % signs.length; return examStartCursor; };

/** Number of exam-prep tests already passed (best score above the pass mark). */
const readPassedTests = () => {
  try {
    const raw = localStorage.getItem("lashab-exam-results");
    if (!raw) return 0;
    const parsed: Record<string, { best?: number }> = JSON.parse(raw);
    return Object.values(parsed).filter(r => (r?.best ?? 0) >= PASS_SCORE).length;
  } catch { return 0; }
};
const levels = [
  { number: 1, fr: "Les panneaux de signalisation", ar: "إشارات المرور", detail: "Reconnaître les 6 familles de panneaux", detailAr: "تعرف على عائلات الإشارات الست", icon: TrafficCone, tint: "violet", questions: signs.length },
  { number: 2, fr: "Les intersections", ar: "التقاطعات", detail: "Feux, passages et croisements", detailAr: "الإشارات الضوئية وممرات العبور", icon: Compass, tint: "blue", questions: countLevel(2) },
  { number: 3, fr: "Les règles de priorité", ar: "قواعد الأسبقية", detail: "Savoir qui passe en premier", detailAr: "تعلم من له حق الأسبقية", icon: ShieldCheck, tint: "orange", questions: countLevel(3) },
  { number: 4, fr: "Conduite & sécurité", ar: "القيادة والسلامة", detail: "Vitesse, distances et météo", detailAr: "السرعة والمسافات والطقس", icon: Target, tint: "mint", questions: countLevel(4) },
  { number: 5, fr: "Manœuvres & stationnement", ar: "المناورات والوقوف", detail: "Se garer, s'insérer, faire demi-tour", detailAr: "الوقوف والاندماج والدوران", icon: SquareParking, tint: "sky", questions: countLevel(5) },
  { number: 6, fr: "Ordre de passage", ar: "ترتيب المرور", detail: "Qui passe en premier au carrefour ?", detailAr: "من يمر أولاً في التقاطع؟", icon: Milestone, tint: "violet", questions: countLevel(6) },
  { number: 7, fr: "Examens blancs", ar: "الاختبارات التجريبية", detail: "20 tests du livre · 16 panneaux + 8 situations", detailAr: "20 اختباراً من الكتاب · 16 إشارة + 8 مواقف", icon: Trophy, tint: "pink", questions: 20 },
];

function AppIcon({ name, size = 20 }: { name: "logo" | "spark"; size?: number }) {
  return name === "logo"
    ? <img src="/logo.jpg" alt="" width={size + 18} height={size + 18} style={{ width: size + 18, height: size + 18, objectFit: "cover", borderRadius: 13, flex: "none" }} />
    : <Sparkles size={size} />;
}

export default function HomePage() {
  const [language, setLanguage] = useState<Language>("fr");
  const [view, setView] = useState<View>("dashboard");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const [learnerId, setLearnerId] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [search, setSearch] = useState("");
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizSelected, setQuizSelected] = useState<string | null>(null);
  const [quizMode, setQuizMode] = useState<"learn" | "exam">("learn");
  const [examCount, setExamCount] = useState(0);
  const [examCorrect, setExamCorrect] = useState(0);
  const [scenarioLevel, setScenarioLevel] = useState(2);
  const [scenarioIndex, setScenarioIndex] = useState(0);
  const [sceneStage, setSceneStage] = useState<"ready" | "playing" | "paused" | "solution">("ready");
  const [sceneSelected, setSceneSelected] = useState<number | null>(null);
  const [toast, setToast] = useState("");
  const [completedTests, setCompletedTests] = useState(0);

  const ar = language === "ar";
  const tr = (fr: string, arabic: string) => ar ? arabic : fr;
  const navigate = (next: View) => { setView(next); setMobileMenu(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const saveProgress = useCallback((updated: Progress) => {
    setProgress(updated);
    localStorage.setItem("lashab-progress", JSON.stringify(updated));
    if (learnerId) fetch("/api/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ learnerId, ...updated }) }).catch(() => {});
  }, [learnerId]);

  useEffect(() => {
    let id = localStorage.getItem("lashab-learner-id");
    if (!id) { id = crypto.randomUUID(); localStorage.setItem("lashab-learner-id", id); }
    setLearnerId(id);
    const saved = localStorage.getItem("lashab-progress");
    if (saved) { try { setProgress(JSON.parse(saved)); } catch {} }
    const savedLang = localStorage.getItem("lashab-language");
    if (savedLang === "ar") setLanguage("ar");
    setCompletedTests(readPassedTests());
    fetch(`/api/progress?id=${encodeURIComponent(id)}`).then(r => r.ok ? r.json() : null).then(data => {
      if (data && (data.totalAnswers > 0 || data.completedSigns?.length > 0 || data.completedScenarios?.length > 0)) {
        setProgress({ completedSigns: data.completedSigns, completedScenarios: data.completedScenarios, correctAnswers: data.correctAnswers, totalAnswers: data.totalAnswers });
      }
    }).catch(() => {});
  }, []);
  useEffect(() => { if (sceneStage === "playing") { const timer = setTimeout(() => setSceneStage("paused"), (currentScenario?.duration ?? 3400) * (currentScenario?.pauseAt ?? 1) + 150); return () => clearTimeout(timer); } }, [sceneStage, scenarioIndex]);
  useEffect(() => { if (toast) { const timer = setTimeout(() => setToast(""), 3400); return () => clearTimeout(timer); } }, [toast]);
  useEffect(() => { document.documentElement.lang = ar ? "ar" : "fr"; document.documentElement.dir = ar ? "rtl" : "ltr"; }, [ar]);

  const completion = Math.round((progress.completedSigns.length / signs.length) * 100);
  const accuracy = progress.totalAnswers ? Math.round(progress.correctAnswers / progress.totalAnswers * 100) : 0;
  const currentSign = signs[quizIndex % signs.length];
  const options = useMemo(() => getOptions(currentSign, quizIndex), [currentSign, quizIndex]);
  const filteredSigns = signs.filter(s => (category === "all" || s.category === category) && (!search || `${s.fr} ${s.ar} ${s.id}`.toLowerCase().includes(search.toLowerCase())));
  const levelScenarios = scenarios.filter(s => s.level === scenarioLevel);
  const currentScenario = levelScenarios[scenarioIndex % levelScenarios.length];
  const originalChoices = currentScenario.choices.map((choice, originalIndex) => ({ choice, originalIndex }));
  const choiceShift = (scenarioIndex + scenarioLevel) % originalChoices.length;
  const scenarioChoices = [...originalChoices.slice(choiceShift), ...originalChoices.slice(0, choiceShift)];
  const getLevelDone = (n: number) => n === 1 ? progress.completedSigns.length : n === 7 ? completedTests : scenarios.filter(s => s.level === n && progress.completedScenarios.includes(s.id)).length;

  const startQuiz = (mode: "learn" | "exam" = "learn", index?: number) => {
    setQuizMode(mode); setQuizSelected(null); setExamCount(0); setExamCorrect(0);
    setQuizIndex(index ?? (mode === "learn" ? Math.max(0, signs.findIndex(s => !progress.completedSigns.includes(s.id))) : nextExamStart()));
    navigate("quiz");
  };
  const startScenario = (level: number) => { setScenarioLevel(level); setScenarioIndex(0); setSceneStage("ready"); setSceneSelected(null); navigate("scenario"); };
  const startLevel = (number: number) => { if (number === 1) startQuiz("learn"); else if (number === 7) navigate("exam"); else startScenario(number); };
  const answerSign = (id: string) => {
    if (quizSelected !== null) return;
    setQuizSelected(id);
    const correct = id === currentSign.id;
    saveProgress({ ...progress, completedSigns: correct && !progress.completedSigns.includes(currentSign.id) ? [...progress.completedSigns, currentSign.id] : progress.completedSigns, correctAnswers: progress.correctAnswers + (correct ? 1 : 0), totalAnswers: progress.totalAnswers + 1 });
    if (quizMode === "exam") { setExamCount(c => c + 1); if (correct) setExamCorrect(c => c + 1); }
  };
  const nextSign = () => { setQuizSelected(null); setQuizIndex(i => (i + 1) % signs.length); };
  const answerScenario = (index: number) => {
    if (sceneSelected !== null) return;
    setSceneSelected(index);
    if ((currentScenario.pauseAt ?? 1) < 1) setTimeout(() => setSceneStage("solution"), 650);
    const correct = index === currentScenario.answer;
    saveProgress({ ...progress, completedScenarios: correct && !progress.completedScenarios.includes(currentScenario.id) ? [...progress.completedScenarios, currentScenario.id] : progress.completedScenarios, correctAnswers: progress.correctAnswers + (correct ? 1 : 0), totalAnswers: progress.totalAnswers + 1 });
  };
  const nextScenario = () => { setSceneSelected(null); setSceneStage("ready"); setScenarioIndex(i => (i + 1) % levelScenarios.length); };
  const switchLang = () => { const next = ar ? "fr" : "ar"; setLanguage(next); localStorage.setItem("lashab-language", next); };

  const navItems = [
    { id: "dashboard" as View, icon: Home, fr: "Tableau de bord", ar: "الرئيسية" },
    { id: "courses" as View, icon: LayoutGrid, fr: "Mes parcours", ar: "مساراتي" },
    { id: "signs" as View, icon: TrafficCone, fr: "Les panneaux", ar: "الإشارات" },
    { id: "exam" as View, icon: Trophy, fr: "Examens blancs", ar: "الاختبارات" },
    { id: "progress" as View, icon: TrendingUp, fr: "Ma progression", ar: "تقدمي" },
  ];

  const sectionHeading = (eyebrow: string, eyebrowAr: string, heading: string, headingAr: string, desc?: string, descAr?: string) => <div className="section-intro"><div className="eyebrow">{tr(eyebrow, eyebrowAr)}</div><h1>{tr(heading, headingAr)}</h1>{desc && <p>{tr(desc, descAr || "")}</p>}</div>;

  if (view === "exam-prep") return <div className={`app-shell ${ar ? "arabic-mode" : ""}`}><ExamPrep language={language} onExit={() => navigate("courses")} /></div>;

  return <div className={`app-shell ${ar ? "arabic-mode" : ""}`}>
    <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
      <Link href="/" className="brand" aria-label="Lashab Auto-école — retour à l'accueil"><AppIcon name="logo" size={24} /><div><strong>LASHAB<span>.</span></strong><small>AUTO-ÉCOLE</small></div></Link>
      <div className="sidebar-section-label">{tr("MENU PRINCIPAL", "القائمة الرئيسية")}</div>
      <Link href="/" className="back-home"><ArrowLeft size={16} /> {tr("Retour au site", "العودة إلى الموقع")}</Link>
      <nav className="side-nav">{navItems.map(item => <button key={item.id} className={`nav-item ${view === item.id || (item.id === "courses" && (view === "quiz" || view === "scenario")) ? "active" : ""}`} onClick={() => navigate(item.id)}><item.icon size={19} strokeWidth={2} /><span>{tr(item.fr, item.ar)}</span>{item.id === "courses" && <span className="nav-count">7</span>}</button>)}</nav>
      <div className="sidebar-section-label sidebar-section-spaced">{tr("APPRENDRE", "التعلم")}</div>
      <nav className="side-nav"><button className="nav-item" onClick={() => startQuiz("learn")}><BookOpen size={19} /><span>{tr("Quiz des panneaux", "اختبار الإشارات")}</span></button><button className="nav-item" onClick={() => startScenario(2)}><Play size={19} /><span>{tr("Mises en situation", "المواقف العملية")}</span></button><button className={`nav-item ${view === "exam" ? "active" : ""}`} onClick={() => navigate("exam")}><Trophy size={19} /><span>{tr("Examens blancs (20)", "الاختبارات (20)")}</span></button></nav>
      <div className="sidebar-bottom"><div className="help-card"><span className="help-icon"><Sparkles size={19} /></span><strong>{tr("Prêt à prendre la route ?", "هل أنت مستعد للطريق؟")}</strong><p>{tr("Progressez un peu chaque jour, à votre rythme.", "تقدم قليلاً كل يوم وفق وتيرتك.")}</p><button onClick={() => startQuiz("learn")}>{tr("Continuer", "متابعة")} <ArrowRight size={15} /></button></div><div className="sidebar-profile"><div className="avatar">LA</div><div><strong>{tr("Mon espace", "مساحتي")}</strong><small>{tr("Élève conducteur", "متعلم القيادة")}</small></div><ChevronRight size={17} /></div></div>
    </aside>
    {mobileMenu && <button className="mobile-overlay" aria-label="Close menu" onClick={() => setMobileMenu(false)} />}
    <div className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="mobile-menu-btn icon-button" onClick={() => setMobileMenu(true)} aria-label="Open menu"><Menu size={22} /></button><div className="breadcrumb">{tr("Espace élève", "فضاء المتعلم")} <ChevronRight size={15} /> <strong>{view === "dashboard" ? tr("Tableau de bord", "الرئيسية") : view === "courses" ? tr("Mes parcours", "مساراتي") : view === "signs" ? tr("Les panneaux", "الإشارات") : view === "progress" ? tr("Ma progression", "تقدمي") : view === "exam" ? tr("Examens blancs", "الاختبارات") : tr("Entraînement", "التدريب")}</strong></div></div><div className="topbar-actions"><span className="top-date"><Clock3 size={16} /> {tr("Apprenez à votre rythme", "تعلم حسب وتيرتك")}</span><button className="language-button" onClick={switchLang} title="Switch language"><Languages size={18} /><span>{ar ? "العربية" : "FR"}</span><ChevronDown size={14} /></button><button className="header-avatar" onClick={() => navigate("progress")} aria-label="Voir mon profil">LA</button></div></header>
      <main className="content">
        {view === "dashboard" && <>
          <div className="welcome-line"><div><div className="eyebrow">{tr("VOTRE ESPACE D'APPRENTISSAGE", "مساحة التعلم الخاصة بك")}</div><h1>{tr("Bonjour, futur conducteur", "مرحباً، أيها السائق المستقبلي")} <span className="wave">👋</span></h1><p>{tr("Un pas de plus vers votre permis. On s'y met ?", "خطوة أخرى نحو رخصة القيادة. هل نبدأ؟")}</p></div><div className="today-pill"><span className="pulse-dot" />{tr("Votre aventure commence ici", "رحلتك تبدأ هنا")}</div></div>
          <div className="hero-card"><div className="hero-copy"><span className="hero-badge"><Sparkles size={14} /> {tr("APPRENEZ. PRATIQUEZ. RÉUSSISSEZ.", "تعلم. تدرب. انجح.")}</span><h2>{tr("La route vers votre permis commence ici.", "طريقك نحو رخصة القيادة يبدأ هنا.")}</h2><p>{tr("Maîtrisez le code de la route, un panneau et une situation à la fois.", "أتقن قانون السير، إشارة وموقفاً في كل مرة.")}</p><button className="hero-cta" onClick={() => startQuiz("learn")}>{tr("Commencer à apprendre", "ابدأ التعلم")} <ArrowRight size={18} /></button></div><div className="hero-image" aria-hidden="true" /><div className="hero-glow" /></div>
          <div className="stat-grid"><div className="stat-card"><span className="stat-icon purple"><BookOpen size={21} /></span><div><span className="stat-label">{tr("Panneaux maîtrisés", "إشارات تعلمتها")}</span><div className="stat-value">{progress.completedSigns.length}<small> / {signs.length}</small></div></div><span className="stat-trend">{completion}%</span></div><div className="stat-card"><span className="stat-icon blue"><Target size={21} /></span><div><span className="stat-label">{tr("Précision des réponses", "دقة الإجابات")}</span><div className="stat-value">{accuracy}<small>%</small></div></div><span className="stat-trend">{progress.totalAnswers} {tr("essais", "محاولات")}</span></div><div className="stat-card"><span className="stat-icon orange"><Zap size={21} /></span><div><span className="stat-label">{tr("Situations réussies", "مواقف نجحت فيها")}</span><div className="stat-value">{progress.completedScenarios.length}<small> / {scenarios.length}</small></div></div><span className="stat-trend">{Math.round(progress.completedScenarios.length / scenarios.length * 100)}%</span></div></div>
          <div className="dashboard-grid"><div className="dashboard-primary"><div className="section-title-row"><div><div className="eyebrow">{tr("APPRENDRE À CONDUIRE", "تعلم القيادة")}</div><h2>{tr("Votre parcours d'apprentissage", "مسارك التعليمي")}</h2></div><button className="text-link" onClick={() => navigate("courses")}>{tr("Voir tout le parcours", "شاهد كل المسار")} <ArrowRight size={16} /></button></div><div className="course-list">{levels.slice(0, 4).map(level => <button key={level.number} className="course-row" onClick={() => startLevel(level.number)}><div className={`course-icon ${level.tint}`}><level.icon size={23} /></div><div className="course-text"><div className="course-topline"><span className="level-kicker">{tr("NIVEAU", "المستوى")} {String(level.number).padStart(2, "0")}</span>{level.number === 1 && <span className="current-badge">{tr("À commencer", "ابدأ الآن")}</span>}</div><strong>{tr(level.fr, level.ar)}</strong><small>{tr(level.detail, level.detailAr)}</small></div><div className="course-end"><span>{getLevelDone(level.number)}/{level.questions}</span><div className="tiny-progress"><i style={{ width: `${Math.min(100, getLevelDone(level.number) / level.questions * 100)}%` }} /></div></div><span className="circle-arrow"><ArrowRight size={17} /></span></button>)}</div></div><div className="dashboard-aside"><div className="section-title-row"><div><div className="eyebrow">{tr("À DÉCOUVRIR", "اكتشف")}</div><h2>{tr("Le saviez-vous ?", "هل تعلم؟")}</h2></div></div><div className="daily-card"><div className="daily-top"><span><Sparkles size={16} /> {tr("PANNEAU DU JOUR", "إشارة اليوم")}</span><span className="daily-dots">•••</span></div><div className="daily-sign"><img src="/signs/A13a.svg" alt="Panneau de danger : enfants" /></div><strong>{tr("Attention aux enfants", "انتبه للأطفال")}</strong><p>{tr("Ralentissez à l'approche d'une école ou d'un lieu fréquenté par les enfants.", "خفف السرعة عند الاقتراب من مدرسة أو مكان يتواجد فيه الأطفال.")}</p><button onClick={() => { setCategory("danger"); navigate("signs"); }}>{tr("Explorer les panneaux", "اكتشف الإشارات")} <ArrowRight size={16} /></button></div></div></div>
          <div className="bottom-banner"><div className="bottom-banner-icon"><GraduationCap size={24} /></div><div><strong>{tr("Apprendre est un voyage, pas une course.", "التعلم رحلة، وليس سباقاً.")}</strong><p>{tr("Quelques minutes de pratique chaque jour font toute la différence.", "بضع دقائق من التدريب كل يوم تحدث فرقاً كبيراً.")}</p></div><button onClick={() => startScenario(2)}>{tr("S'entraîner", "تدرب الآن")} <ArrowRight size={16} /></button></div>
        </>}
        {view === "courses" && <>{sectionHeading("VOTRE FEUILLE DE ROUTE", "خارطة طريقك", "Apprenez, étape par étape.", "تعلم خطوة بخطوة.", "Un parcours complet pour comprendre la route et conduire en confiance.", "مسار كامل لفهم الطريق والقيادة بثقة.")}<div className="course-banner"><div><span className="mini-pill"><Sparkles size={15} /> {tr("VOTRE OBJECTIF", "هدفك")}</span><h2>{tr("Chaque grand conducteur a commencé ici.", "كل سائق ماهر بدأ من هنا.")}</h2><p>{tr("5 niveaux. Des leçons interactives. Votre permis à portée de main.", "5 مستويات. دروس تفاعلية. رخصتك في متناول يدك.")}</p></div><div className="course-banner-art"><TrafficCone size={94} strokeWidth={1.1} /></div></div><div className="all-levels">{levels.map(level => <button key={level.number} className="level-card" onClick={() => startLevel(level.number)}><div className={`level-art ${level.tint}`}><level.icon size={31} /></div><div className="level-card-body"><span className="level-kicker">{tr("NIVEAU", "المستوى")} {String(level.number).padStart(2, "0")}</span><h3>{tr(level.fr, level.ar)}</h3><p>{tr(level.detail, level.detailAr)}</p><div className="level-card-bottom"><span><CircleHelp size={15} /> {level.questions} {tr("questions", "أسئلة")}</span><span>{getLevelDone(level.number) > 0 ? `${getLevelDone(level.number)} ${tr("terminés", "مكتملة")}` : tr("À découvrir", "اكتشفه")}</span></div><div className="level-progress"><i style={{ width: `${Math.min(100, getLevelDone(level.number) / level.questions * 100)}%` }} /></div></div><span className="level-arrow"><ArrowRight size={19} /></span></button>)}</div></>}
        {view === "signs" && <>{sectionHeading("BIBLIOTHÈQUE DES PANNEAUX", "مكتبة الإشارات", "Tous les panneaux, au même endroit.", "كل الإشارات في مكان واحد.", "Explorez les signes de la route en français et en arabe.", "اكتشف إشارات المرور بالفرنسية والعربية.")}<div className="library-toolbar"><div className="search-box"><Search size={19} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder={tr("Rechercher un panneau...", "ابحث عن إشارة...")} aria-label={tr("Rechercher", "بحث")} />{search && <button onClick={() => setSearch("")} aria-label="Effacer"><X size={16} /></button>}</div><button className="practice-small" onClick={() => startQuiz("learn")}><Play size={16} fill="currentColor" />{tr("Faire un quiz", "ابدأ اختباراً")}</button></div><div className="filter-row"><button className={category === "all" ? "filter active" : "filter"} onClick={() => setCategory("all")}>{tr("Tous les panneaux", "كل الإشارات")} <span>{signs.length}</span></button>{categories.map(c => <button key={c.id} className={category === c.id ? "filter active" : "filter"} onClick={() => setCategory(c.id)}><i style={{ backgroundColor: c.color }} />{tr(c.fr, c.ar)} <span>{signs.filter(s => s.category === c.id).length}</span></button>)}</div><div className="library-count">{filteredSigns.length} {tr("panneaux trouvés", "إشارة موجودة")}</div><div className="sign-grid">{filteredSigns.map(s => <button key={s.id} className="sign-card" onClick={() => startQuiz("learn", signs.indexOf(s))}><div className="sign-card-image"><img src={s.icon} alt={s.fr} /></div><span className={`sign-category ${s.category}`}>{tr(categories.find(c => c.id === s.category)?.fr || "", categories.find(c => c.id === s.category)?.ar || "")}</span><strong>{tr(s.fr, s.ar)}</strong><small>{tr(s.ar, s.fr)}</small>{progress.completedSigns.includes(s.id) && <span className="known-check"><Check size={13} /></span>}</button>)}</div>{filteredSigns.length === 0 && <div className="empty-state"><Search size={32} /><strong>{tr("Aucun panneau trouvé", "لم يتم العثور على إشارات")}</strong><p>{tr("Essayez un autre mot-clé ou une autre catégorie.", "جرب كلمة أخرى أو فئة مختلفة.")}</p></div>}<p className="asset-credit">{tr("Illustrations des panneaux : bchartier/road-signs (CC0) et Mapillary Sprite Source.", "رسومات الإشارات: bchartier/road-signs و Mapillary Sprite Source.")}</p></>}
        {view === "quiz" && <>{sectionHeading(quizMode === "exam" ? "EXAMEN BLANC" : "NIVEAU 01 · LES PANNEAUX", quizMode === "exam" ? "اختبار تجريبي" : "المستوى 01 · الإشارات", quizMode === "exam" ? "Testez vos connaissances." : "Que signifie ce panneau ?", quizMode === "exam" ? "اختبر معلوماتك." : "ماذا تعني هذه الإشارة؟", quizMode === "exam" ? "20 questions pour vous entraîner dans les conditions de l'examen." : "Observez le panneau et choisissez une seule bonne réponse.", quizMode === "exam" ? "20 سؤالاً للتدرب كما في الامتحان." : "انظر إلى الإشارة واختر إجابة صحيحة واحدة.")}<div className="practice-layout"><div className="practice-main">{quizMode === "exam" && examCount >= 20 && quizSelected === null ? <div className="finish-card"><span className="finish-icon"><Trophy size={38} /></span><div className="eyebrow">{tr("EXAMEN TERMINÉ", "انتهى الاختبار")}</div><h2>{tr("Bravo, beau travail !", "أحسنت، عمل رائع!")}</h2><p>{tr("Vous avez obtenu", "لقد حصلت على")} <strong>{examCorrect} / 20</strong> {tr("bonnes réponses.", "إجابة صحيحة.")}</p><button className="primary-button" onClick={() => startQuiz("exam")}>{tr("Recommencer", "إعادة المحاولة")} <RotateCcw size={17} /></button></div> : <><div className="question-top"><div><span className="question-tag"><BookOpen size={15} /> {tr("QUESTION", "السؤال")} {quizMode === "exam" ? examCount + 1 : quizIndex + 1}</span><span className={`sign-category ${currentSign.category}`}>{tr(categories.find(c => c.id === currentSign.category)?.fr || "", categories.find(c => c.id === currentSign.category)?.ar || "")}</span></div><span className="question-total">{quizMode === "exam" ? `${examCount + 1} / 20` : `${quizIndex + 1} / ${signs.length}`}</span></div><div className="quiz-progress"><i style={{ width: `${quizMode === "exam" ? (examCount / 20) * 100 : ((quizIndex + 1) / signs.length) * 100}%` }} /></div><div className="sign-display"><div className="sign-display-halo" /><img src={currentSign.icon} alt={tr("Panneau à identifier", "إشارة للتعرف عليها")} /><span className="sign-display-label">{tr("OBSERVEZ LE PANNEAU", "انظر إلى الإشارة")}</span></div><div className="quiz-question"><h2>{tr("Que signifie ce panneau ?", "ماذا تعني هذه الإشارة؟")}</h2><p>{tr("Sélectionnez la bonne réponse parmi les propositions suivantes.", "اختر الإجابة الصحيحة من الخيارات التالية.")}</p></div><div className="answer-list">{options.map((option, i) => { const selected = quizSelected === option.id; const isCorrect = quizSelected !== null && option.id === currentSign.id; const isWrong = selected && option.id !== currentSign.id; return <button key={option.id} disabled={quizSelected !== null} className={`answer-option ${isCorrect ? "correct" : ""} ${isWrong ? "wrong" : ""}`} onClick={() => answerSign(option.id)}><span className="answer-letter">{String.fromCharCode(65 + i)}</span><span>{tr(option.fr, option.ar)}</span>{isCorrect ? <CheckCircle2 size={21} /> : isWrong ? <XCircle size={21} /> : <span className="answer-radio" />}</button>; })}</div>{quizSelected !== null && <div className={`answer-feedback ${quizSelected === currentSign.id ? "success" : "error"}`}><div className="feedback-icon">{quizSelected === currentSign.id ? <Check size={21} /> : <X size={21} />}</div><div><strong>{quizSelected === currentSign.id ? tr("Excellente réponse !", "إجابة ممتازة!") : tr("Pas tout à fait !", "ليس تماماً!")}</strong><p>{tr("Ce panneau signifie :", "تعني هذه الإشارة:")} <b>{tr(currentSign.fr, currentSign.ar)}</b></p></div></div>}<div className="question-footer"><button className="ghost-button" onClick={() => navigate("courses")}><ArrowLeft size={17} /> {tr("Quitter", "خروج")}</button><button className="primary-button" onClick={nextSign} disabled={quizSelected === null}>{tr("Question suivante", "السؤال التالي")} <ArrowRight size={17} /></button></div></>}</div><aside className="practice-aside"><div className="tip-card"><span className="tip-icon"><Volume2 size={20} /></span><h3>{tr("Petit conseil", "نصيحة صغيرة")}</h3><p>{tr("Observez d'abord la forme et la couleur du panneau : elles donnent un indice sur sa famille.", "لاحظ أولاً شكل ولون الإشارة: فهي تدلك على نوعها.")}</p><div className="tip-divider" /><div className="tip-families"><span>△ <b>{tr("Triangle", "مثلث")}</b> — {tr("danger", "خطر")}</span><span>◯ <b>{tr("Cercle rouge", "دائرة حمراء")}</b> — {tr("interdiction", "منع")}</span><span>● <b>{tr("Cercle bleu", "دائرة زرقاء")}</b> — {tr("obligation", "إجبار")}</span></div></div><div className="mini-score"><span className="stat-icon purple"><Target size={19} /></span><div><small>{tr("Votre précision", "دقة إجاباتك")}</small><strong>{accuracy}%</strong></div></div></aside></div></>}
        {view === "scenario" && <>{sectionHeading(`NIVEAU ${String(scenarioLevel).padStart(2, "0")} · MISE EN SITUATION`, `المستوى ${scenarioLevel} · موقف عملي`, tr(levels[scenarioLevel - 1].fr, levels[scenarioLevel - 1].ar), tr(levels[scenarioLevel - 1].fr, levels[scenarioLevel - 1].ar), "Regardez la scène, puis prenez la bonne décision.", "شاهد المشهد ثم اتخذ القرار الصحيح.")}<div className="practice-layout"><div className="practice-main scene-main"><div className="question-top"><span className="question-tag"><Play size={15} /> {tr("SCÉNARIO", "المشهد")} {scenarioIndex + 1}</span><span className="question-total">{scenarioIndex + 1} / {levelScenarios.length}</span></div><div className="scene-heading"><h2>{tr(currentScenario.title, currentScenario.titleAr)}</h2><p>{tr(currentScenario.situation, currentScenario.situationAr)}</p></div><RoadStage scenario={currentScenario} stage={sceneStage} language={language} /><div className="scene-control"><span className={`scene-status ${sceneStage}`}><span className="pulse-dot" />{sceneStage === "ready" ? tr("Prêt à observer", "جاهز للمشاهدة") : sceneStage === "playing" ? tr("Scène en cours...", "المشهد قيد التشغيل...") : tr("Scène en pause · À vous de jouer", "المشهد متوقف · دورك الآن")}</span><span className="scene-buttons"><button onClick={() => { setSceneStage("playing"); setSceneSelected(null); }}><RotateCcw size={16} /> {sceneStage === "ready" ? tr("Lancer la scène", "شغل المشهد") : tr("Revoir la scène", "أعد المشاهدة")}</button>{sceneSelected !== null && (currentScenario.pauseAt ?? 1) < 1 && <button className="solution-button" onClick={() => setSceneStage("solution")}><Play size={15} fill="currentColor" /> {tr("Voir l'ordre de passage", "شاهد ترتيب المرور")}</button>}</span></div>{(sceneStage === "paused" || sceneStage === "solution") && <div className="scene-answers"><div className="quiz-question"><h2>{tr(currentScenario.question, currentScenario.questionAr)}</h2><p>{tr("Choisissez la réaction la plus sûre.", "اختر التصرف الأكثر أماناً.")}</p></div><div className="answer-list">{scenarioChoices.map(({ choice, originalIndex: i }, displayIndex) => <button key={i} disabled={sceneSelected !== null} onClick={() => answerScenario(i)} className={`answer-option ${sceneSelected !== null && i === currentScenario.answer ? "correct" : ""} ${sceneSelected === i && i !== currentScenario.answer ? "wrong" : ""}`}><span className="answer-letter">{String.fromCharCode(65 + displayIndex)}</span><span>{tr(choice.fr, choice.ar)}</span>{sceneSelected !== null && i === currentScenario.answer ? <CheckCircle2 size={21} /> : sceneSelected === i ? <XCircle size={21} /> : <span className="answer-radio" />}</button>)}</div>{sceneSelected !== null && <div className={`answer-feedback ${sceneSelected === currentScenario.answer ? "success" : "error"}`}><div className="feedback-icon">{sceneSelected === currentScenario.answer ? <Check size={21} /> : <X size={21} />}</div><div><strong>{sceneSelected === currentScenario.answer ? tr("Bonne décision !", "قرار صحيح!") : tr("Ce n'est pas la bonne décision", "هذا ليس القرار الصحيح")}</strong><p>{tr(currentScenario.explanation, currentScenario.explanationAr)}</p></div></div>}</div>}<div className="question-footer"><button className="ghost-button" onClick={() => navigate("courses")}><ArrowLeft size={17} /> {tr("Quitter", "خروج")}</button><button className="primary-button" onClick={nextScenario} disabled={sceneSelected === null}>{tr("Scène suivante", "المشهد التالي")} <ArrowRight size={17} /></button></div></div><aside className="practice-aside"><div className="tip-card"><span className="tip-icon"><ShieldCheck size={20} /></span><h3>{tr("Réflexe sécurité", "رد فعل آمن")}</h3><p>{tr("Avant de répondre, repérez les autres véhicules, la signalisation et les usagers vulnérables.", "قبل الإجابة، انتبه للسيارات الأخرى والإشارات ومستعملي الطريق الأكثر عرضة للخطر.")}</p><div className="tip-divider" /><span className="tip-foot"><CheckCircle2 size={16} /> {tr("Prenez le temps de bien observer.", "خذ وقتك للملاحظة جيداً.")}</span></div></aside></div></>}
        {view === "exam" && <ExamPrep language={language} onTestCompleted={() => setCompletedTests(readPassedTests())} />}
        {view === "progress" && <>{sectionHeading("VOTRE ÉVOLUTION", "تطورك", "Chaque progrès compte.", "كل تقدم مهم.", "Suivez votre apprentissage et célébrez vos réussites.", "تابع تعلمك واحتفل بإنجازاتك.")}<div className="progress-hero"><div><span className="mini-pill"><Sparkles size={15} /> {tr("VOTRE PARCOURS", "مسارك")}</span><h2>{tr("Continuez sur votre lancée !", "واصل تقدمك!")}</h2><p>{tr("Vous construisez vos connaissances, une bonne réponse à la fois.", "تبني معرفتك، إجابة صحيحة في كل مرة.")}</p><button onClick={() => startQuiz("learn")}>{tr("Continuer à apprendre", "تابع التعلم")} <ArrowRight size={17} /></button></div><div className="progress-hero-ring" style={{ background: `conic-gradient(#ffffff ${completion}%, rgba(255,255,255,.22) 0)` }}><div><strong>{completion}%</strong><small>{tr("panneaux", "إشارات")}</small></div></div></div><div className="stat-grid progress-stats"><div className="stat-card"><span className="stat-icon purple"><TrafficCone size={21} /></span><div><span className="stat-label">{tr("Panneaux reconnus", "إشارات معروفة")}</span><div className="stat-value">{progress.completedSigns.length}<small> / {signs.length}</small></div></div></div><div className="stat-card"><span className="stat-icon blue"><Target size={21} /></span><div><span className="stat-label">{tr("Bonnes réponses", "إجابات صحيحة")}</span><div className="stat-value">{progress.correctAnswers}<small> / {progress.totalAnswers}</small></div></div></div><div className="stat-card"><span className="stat-icon orange"><ShieldCheck size={21} /></span><div><span className="stat-label">{tr("Scénarios réussis", "مواقف ناجحة")}</span><div className="stat-value">{progress.completedScenarios.length}<small> / {scenarios.length}</small></div></div></div></div><div className="progress-detail"><div className="progress-panel"><div className="section-title-row"><div><div className="eyebrow">{tr("EN DÉTAIL", "بالتفصيل")}</div><h2>{tr("Maîtrise des panneaux", "إتقان الإشارات")}</h2></div></div>{categories.map(c => { const total = signs.filter(s => s.category === c.id).length; const done = signs.filter(s => s.category === c.id && progress.completedSigns.includes(s.id)).length; return <div className="category-progress" key={c.id}><div className="category-progress-top"><span><i style={{ backgroundColor: c.color }} />{tr(c.fr, c.ar)}</span><strong>{done} / {total}</strong></div><div className="category-track"><i style={{ width: `${done / total * 100}%`, backgroundColor: c.color }} /></div></div> })}</div><div className="progress-panel action-panel"><span className="action-panel-icon"><Flag size={27} /></span><h3>{tr("La pratique fait la différence", "التدريب يصنع الفارق")}</h3><p>{tr("Reprenez les panneaux ou entraînez-vous aux situations de conduite pour avancer à votre rythme.", "راجع الإشارات أو تدرب على مواقف القيادة لتتقدم حسب وتيرتك.")}</p><button onClick={() => startScenario(2)}>{tr("Pratiquer un scénario", "تدرب على موقف")} <ArrowRight size={17} /></button></div></div></>}
      </main><footer className="footer">© {new Date().getFullYear()} Lashab Auto-école <span>•</span> {tr("Apprendre la route autrement", "تعلم القيادة بطريقة مختلفة")}</footer>
    </div>
    <nav className="mobile-bottom-nav">{navItems.map(item => <button key={item.id} className={view === item.id || (item.id === "courses" && (view === "quiz" || view === "scenario")) ? "active" : ""} onClick={() => navigate(item.id)}><item.icon size={21} /><span>{tr(item.fr, item.ar)}</span></button>)}</nav>
    {toast && <div className="toast" role="status" aria-live="polite">{toast}</div>}
  </div>;
}

function RoadStage({ scenario, stage, language }: { scenario: ScenarioType; stage: "ready" | "playing" | "paused" | "solution"; language: Language }) {
  const ar = language === "ar";
  return <div className={`road-stage ${stage}`}>
    <RoadScene3D config={scenario.scene} stage={stage} duration={scenario.duration ?? 3400} pauseAt={scenario.pauseAt ?? 1} />
    <span className="scene-chip">{ar ? "مشهد ثلاثي الأبعاد" : "Scène 3D"}</span>
    {scenario.scene.actors.some(a => a.label) && <div className="scene-legend">{scenario.scene.actors.filter(a => a.label).map(a => <span key={a.label}><i style={{ backgroundColor: a.color ?? "#6a63ef" }}>{a.label}</i>{a.hero ? (ar ? "أنت" : "Vous") : ""}</span>)}</div>}
    {stage === "ready" && <div className="scene-overlay-label"><Play size={18} fill="currentColor" /> {ar ? "شغل المشهد للبدء" : "Lancez la scène pour commencer"}</div>}
    {stage === "paused" && <div className="scene-overlay-label"><Pause size={17} fill="currentColor" /> {ar ? "توقف المشهد. ماذا تفعل؟" : "La scène s'arrête. Que faites-vous ?"}</div>}
    {stage === "solution" && <div className="scene-overlay-label solution"><CheckCircle2 size={17} /> {ar ? "ترتيب المرور الصحيح" : "Ordre de passage correct"}</div>}
  </div>;
}
