"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, ClipboardList, Play, RotateCcw,
  ShieldCheck, Target, Trophy, X, XCircle,
} from "lucide-react";
import {
  examTests, PANEL_QUESTIONS, PASS_SCORE, PRIORITY_QUESTIONS, QUESTIONS_PER_TEST,
  TEST_COUNT, type ExamQuestion, type ExamResult,
} from "@/lib/exams";
import type { Language } from "@/lib/signs";
import styles from "./ExamPrep.module.css";

const RoadScene3D = dynamic(() => import("@/components/RoadScene3D"), {
  ssr: false,
  loading: () => <div className="scene-loading"><span className="scene-spinner" /></div>,
});

const STORAGE_KEY = "lashab-exam-results";
const RESULTS_EVENT = "lashab-exam-results-changed";
type Stage = "ready" | "playing" | "paused" | "solution";
type Results = Record<string, ExamResult>;

function readRawResults(): string {
  try { return localStorage.getItem(STORAGE_KEY) ?? ""; } catch { return ""; }
}

function subscribeResults(onChange: () => void) {
  window.addEventListener(RESULTS_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(RESULTS_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function parseResults(raw: string): Results {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    return parsed as Results;
  } catch {
    return {};
  }
}

function scoreOf(questions: ExamQuestion[], answers: (number | null)[]): number {
  return questions.reduce((total, question, index) => (
    answers[index] !== null && answers[index] === question.answer ? total + 1 : total
  ), 0);
}

export default function ExamPrep({ language, onTestCompleted }: { language: Language; onTestCompleted?: () => void }) {
  const ar = language === "ar";
  const tr = (fr: string, arabic: string) => (ar ? arabic : fr);

  const rawResults = useSyncExternalStore(subscribeResults, readRawResults, () => "");
  const results = useMemo(() => parseResults(rawResults), [rawResults]);
  const [active, setActive] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [stage, setStage] = useState<Stage>("ready");
  const [finished, setFinished] = useState(false);

  const test = active === null ? null : examTests[active];
  const question: ExamQuestion | undefined = test?.questions[step];
  const picked = answers[step] ?? null;

  useEffect(() => {
    if (!question || question.kind !== "priority" || stage !== "playing") return;
    const delay = (question.scenario.duration ?? 7600) * (question.scenario.pauseAt ?? 1) + 150;
    const timer = setTimeout(() => setStage("paused"), delay);
    return () => clearTimeout(timer);
  }, [stage, question]);

  const startTest = (index: number) => {
    setActive(index);
    setStep(0);
    setAnswers(Array<number | null>(QUESTIONS_PER_TEST).fill(null));
    setStage("ready");
    setFinished(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const backToList = () => {
    setActive(null);
    setFinished(false);
    setAnswers([]);
    setStage("ready");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const answer = (index: number) => {
    if (picked !== null) return;
    const updated = answers.slice();
    updated[step] = index;
    setAnswers(updated);
    if (question?.kind === "priority" && (question.scenario.pauseAt ?? 1) < 1) setStage("solution");
  };

  const finish = () => {
    if (!test) return;
    const final = scoreOf(test.questions, answers);
    const previous = results[test.id];
    const record: ExamResult = {
      best: Math.max(previous?.best ?? 0, final),
      last: final,
      attempts: (previous?.attempts ?? 0) + 1,
      updatedAt: new Date().toISOString(),
    };
    const updated = { ...results, [test.id]: record };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event(RESULTS_EVENT));
    } catch { /* storage unavailable */ }
    setFinished(true);
    onTestCompleted?.();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goNext = () => {
    if (step + 1 >= QUESTIONS_PER_TEST) { finish(); return; }
    setStep(step + 1);
    setStage("ready");
  };

  /* ─────────────────────────── Test list ─────────────────────────── */
  if (!test) {
    const done = examTests.filter(t => results[t.id]);
    const passed = done.filter(t => (results[t.id]?.best ?? 0) >= PASS_SCORE).length;
    const best = done.reduce((top, t) => Math.max(top, results[t.id]?.best ?? 0), 0);

    return <div className={styles.exam}>
      <div className="section-intro">
        <div className="eyebrow">{tr("PRÉPARATION À L'EXAMEN", "التحضير للامتحان")}</div>
        <h1>{tr("Les 20 tests de l'examen.", "الاختبارات العشرون للامتحان.")}</h1>
        <p>{tr(
          "Chaque test reprend la page du livre : 16 panneaux à identifier dans l'ordre, puis 8 mises en situation, soit 24 questions.",
          "كل اختبار يتبع صفحة الكتاب: 16 إشارة للتعرف عليها بالترتيب ثم 8 مواقف عملية، أي 24 سؤالاً.",
        )}</p>
      </div>

      <div className={styles.summary}>
        <div><span className="eyebrow">{tr("TESTS", "الاختبارات")}</span><strong>{TEST_COUNT}</strong><small>{tr("tests complets", "اختبار كامل")}</small></div>
        <div><span className="eyebrow">{tr("QUESTIONS", "الأسئلة")}</span><strong>{QUESTIONS_PER_TEST}</strong><small>{tr("16 + 8 par test", "16 + 8 لكل اختبار")}</small></div>
        <div><span className="eyebrow">{tr("SEUIL", "الحد الأدنى")}</span><strong>{PASS_SCORE}/{QUESTIONS_PER_TEST}</strong><small>{tr("pour réussir", "للنجاح")}</small></div>
        <div><span className="eyebrow">{tr("MA PROGRESSION", "تقدمي")}</span><strong>{passed}/{TEST_COUNT}</strong><small>{done.length > 0 ? `${tr("meilleur score", "أفضل نتيجة")} ${best}/${QUESTIONS_PER_TEST}` : tr("aucun test encore", "لم تجرِ أي اختبار")}</small></div>
      </div>

      <div className={styles.grid}>
        {examTests.map((t, index) => {
          const result = results[t.id];
          const isPassed = (result?.best ?? 0) >= PASS_SCORE;
          return <button key={t.id} className={`${styles.card} ${isPassed ? styles.cardPassed : ""}`} onClick={() => startTest(index)}>
            <div className={styles.cardTop}>
              <span className={styles.num}>{String(t.number).padStart(2, "0")}</span>
              <span className={`${styles.tag} ${isPassed ? styles.tagPassed : ""}`}>
                {result ? `${result.best}/${QUESTIONS_PER_TEST}` : tr("Nouveau", "جديد")}
              </span>
            </div>
            <strong>{tr(t.title, t.titleAr)}</strong>
            <small>{tr("16 panneaux · 8 situations", "16 إشارة · 8 مواقف")}</small>
            <div className={styles.bar}><i style={{ width: `${((result?.best ?? 0) / QUESTIONS_PER_TEST) * 100}%` }} /></div>
          </button>;
        })}
      </div>
    </div>;
  }

  /* ─────────────────────────── Test result ─────────────────────────── */
  if (finished) {
    const final = scoreOf(test.questions, answers);
    const panels = scoreOf(test.questions.slice(0, PANEL_QUESTIONS), answers.slice(0, PANEL_QUESTIONS));
    const priorities = scoreOf(test.questions.slice(PANEL_QUESTIONS), answers.slice(PANEL_QUESTIONS));
    const success = final >= PASS_SCORE;

    return <div className={styles.exam}>
      <div className={`${styles.result} ${success ? styles.resultPass : styles.resultFail}`}>
        <span className="finish-icon"><Trophy size={38} /></span>
        <div className="eyebrow">{tr("TEST TERMINÉ", "انتهى الاختبار")} · {test.title}</div>
        <h2>{success ? tr("Test réussi !", "نجحت في الاختبار!") : tr("Encore un effort", "لا يزال يحتاج مجهوداً")}</h2>
        <p>{tr("Vous avez obtenu", "لقد حصلت على")} <strong>{final} / {QUESTIONS_PER_TEST}</strong>{tr(` (seuil : ${PASS_SCORE}).`, ` (الحد الأدنى: ${PASS_SCORE}).`)}</p>
        <div className={styles.breakdown}>
          <div><span className="stat-icon purple"><ClipboardList size={19} /></span><strong>{panels}/{PANEL_QUESTIONS}</strong><small>{tr("Panneaux", "الإشارات")}</small></div>
          <div><span className="stat-icon orange"><ShieldCheck size={19} /></span><strong>{priorities}/{PRIORITY_QUESTIONS}</strong><small>{tr("Mises en situation", "المواقف")}</small></div>
        </div>
        <div className={styles.resultActions}>
          <button className="primary-button" onClick={() => startTest(test.number - 1)}><RotateCcw size={17} /> {tr("Refaire ce test", "أعد هذا الاختبار")}</button>
          <button className="ghost-button" onClick={backToList}><ArrowLeft size={17} /> {tr("Tous les tests", "كل الاختبارات")}</button>
        </div>
      </div>

      <div className={styles.review}>
        <div className="section-title-row"><div><div className="eyebrow">{tr("CORRECTION", "التصحيح")}</div><h2>{tr("Revue question par question", "مراجعة سؤالاً بسؤال")}</h2></div></div>
        {test.questions.map((item, index) => {
          const given = answers[index];
          const ok = given === item.answer;
          const givenText = given !== null ? (ar ? item.options[given].ar : item.options[given].fr) : tr("Sans réponse", "بدون إجابة");
          const rightText = ar ? item.options[item.answer].ar : item.options[item.answer].fr;
          return <div key={item.id} className={`${styles.reviewRow} ${ok ? styles.reviewOk : styles.reviewKo}`}>
            <span className={styles.reviewIndex}>{index + 1}</span>
            <div className={styles.reviewBody}>
              <strong>{item.kind === "panel"
                ? tr("Panneau à identifier", "إشارة للتعرف عليها")
                : `${tr("Priorité", "أولوية")} · ${ar ? item.scenario.titleAr : item.scenario.title}`}</strong>
              {!ok && <small>{tr("Votre réponse", "إجابتك")} : {givenText}</small>}
              <small>{tr("Bonne réponse", "الإجابة الصحيحة")} : {rightText}</small>
            </div>
            {ok ? <CheckCircle2 size={19} /> : <XCircle size={19} />}
          </div>;
        })}
      </div>
    </div>;
  }

  /* ─────────────────────────── Running test ─────────────────────────── */
  const isPanel = question?.kind === "panel";
  const answered = picked !== null;
  const progress = ((step + (answered ? 1 : 0)) / QUESTIONS_PER_TEST) * 100;

  return <div className={styles.exam}>
    <div className={styles.runnerHead}>
      <button className="ghost-button" onClick={backToList}><ArrowLeft size={16} /> {tr("Quitter", "خروج")}</button>
      <div className={styles.runnerTitle}>
        <strong>{tr(test.title, test.titleAr)}</strong>
        <small>{isPanel
          ? `${tr("Panneaux", "الإشارات")} ${step + 1}/${PANEL_QUESTIONS}`
          : `${tr("Situations", "المواقف")} ${step - PANEL_QUESTIONS + 1}/${PRIORITY_QUESTIONS}`}</small>
      </div>
      <span className={styles.runnerScore}><Target size={15} /> {scoreOf(test.questions, answers)}/{QUESTIONS_PER_TEST}</span>
    </div>

    <div className={styles.runnerProgress}><i style={{ width: `${progress}%` }} /></div>

    <div className="practice-layout">
      <div className="practice-main">
        <div className="question-top">
          <div>
            <span className="question-tag">{isPanel ? <ClipboardList size={15} /> : <ShieldCheck size={15} />} {isPanel ? tr("PANNEAU", "إشارة") : tr("SITUATION", "موقف")} {step + 1}</span>
            {isPanel && question && <span className={`sign-category ${question.sign.category}`}>{tr(
              question.sign.category === "danger" ? "Danger" : question.sign.category === "interdit" ? "Interdiction" : question.sign.category === "obligation" ? "Obligation" : question.sign.category === "priorite" ? "Priorité" : question.sign.category === "indication" ? "Indication" : "Fin d'interdiction",
              question.sign.category === "danger" ? "خطر" : question.sign.category === "interdit" ? "منع" : question.sign.category === "obligation" ? "إجبار" : question.sign.category === "priorite" ? "أسبقية" : question.sign.category === "indication" ? "إرشاد" : "نهاية المنع",
            )}</span>}
          </div>
          <span className="question-total">{step + 1} / {QUESTIONS_PER_TEST}</span>
        </div>

        {question?.kind === "panel" && <>
          <div className="sign-display">
            <div className="sign-display-halo" />
            <img src={question.sign.icon} alt={tr("Panneau à identifier", "إشارة للتعرف عليها")} />
            <span className="sign-display-label">{tr("OBSERVEZ LE PANNEAU", "انظر إلى الإشارة")}</span>
          </div>
          <div className="quiz-question">
            <h2>{tr("Que signifie ce panneau ?", "ماذا تعني هذه الإشارة؟")}</h2>
            <p>{tr("Une seule réponse est correcte.", "إجابة واحدة فقط صحيحة.")}</p>
          </div>
        </>}

        {question?.kind === "priority" && <>
          <div className="scene-heading">
            <h2>{tr(question.scenario.title, question.scenario.titleAr)}</h2>
            <p>{tr(question.scenario.situation, question.scenario.situationAr)}</p>
          </div>
          <div className={`road-stage ${stage}`}>
            <RoadScene3D config={question.scenario.scene} stage={stage} duration={question.scenario.duration ?? 7600} pauseAt={question.scenario.pauseAt ?? 1} />
            <span className="scene-chip">{tr("Scène 3D", "مشهد ثلاثي الأبعاد")}</span>
            {question.scenario.scene.actors.some(a => a.label) && <div className="scene-legend">{question.scenario.scene.actors.filter(a => a.label).map(a => (
              <span key={a.label}><i style={{ backgroundColor: a.color ?? "#6a63ef" }}>{a.label}</i>{a.hero ? tr("Vous", "أنت") : ""}</span>
            ))}</div>}
            {stage === "ready" && <div className="scene-overlay-label"><Play size={18} fill="currentColor" /> {tr("Lancez la scène pour commencer", "شغل المشهد للبدء")}</div>}
            {stage === "paused" && <div className="scene-overlay-label"><ShieldCheck size={17} /> {tr("La scène s'arrête. À vous de décider.", "يتوقف المشهد. دورك الآن.")}</div>}
            {stage === "solution" && <div className="scene-overlay-label solution"><CheckCircle2 size={17} /> {tr("Ordre de passage correct", "ترتيب المرور الصحيح")}</div>}
          </div>
          <div className="scene-control">
            <span className={`scene-status ${stage}`}><span className="pulse-dot" />{stage === "ready"
              ? tr("Prêt à observer", "جاهز للمشاهدة")
              : stage === "playing" ? tr("Scène en cours...", "المشهد قيد التشغيل...") : tr("Scène en pause · À vous de jouer", "المشهد متوقف · دورك الآن")}</span>
            <span className="scene-buttons">
              <button onClick={() => { setStage("playing"); }}><RotateCcw size={16} /> {stage === "ready" ? tr("Lancer la scène", "شغل المشهد") : tr("Revoir la scène", "أعد المشاهدة")}</button>
              {answered && (question.scenario.pauseAt ?? 1) < 1 && <button className="solution-button" onClick={() => setStage("solution")}><Play size={15} fill="currentColor" /> {tr("Voir l'ordre de passage", "شاهد ترتيب المرور")}</button>}
            </span>
          </div>
          {(stage === "paused" || stage === "solution") && <div className="scene-answers">
            <div className="quiz-question">
              <h2>{tr(question.scenario.question, question.scenario.questionAr)}</h2>
              <p>{tr("Choisissez la bonne réponse.", "اختر الإجابة الصحيحة.")}</p>
            </div>
          </div>}
        </>}

        {question && (isPanel || stage === "paused" || stage === "solution") && <>
          <div className="answer-list">
            {question.options.map((option, index) => {
              const selected = picked === index;
              const isCorrect = answered && index === question.answer;
              const isWrong = selected && index !== question.answer;
              return <button
                key={option.key}
                disabled={answered}
                className={`answer-option ${isCorrect ? "correct" : ""} ${isWrong ? "wrong" : ""}`}
                onClick={() => answer(index)}
              >
                <span className="answer-letter">{String.fromCharCode(65 + index)}</span>
                <span>{tr(option.fr, option.ar)}</span>
                {isCorrect ? <CheckCircle2 size={21} /> : isWrong ? <XCircle size={21} /> : <span className="answer-radio" />}
              </button>;
            })}
          </div>

          {answered && <div className={`answer-feedback ${picked === question.answer ? "success" : "error"}`}>
            <div className="feedback-icon">{picked === question.answer ? <Check size={21} /> : <X size={21} />}</div>
            <div>
              <strong>{picked === question.answer ? tr("Excellente réponse !", "إجابة ممتازة!") : tr("Pas tout à fait !", "ليس تماماً!")}</strong>
              <p>{question.kind === "panel"
                ? <>{tr("Ce panneau signifie :", "تعني هذه الإشارة:")} <b>{tr(question.sign.fr, question.sign.ar)}</b></>
                : tr(question.scenario.explanation, question.scenario.explanationAr)}</p>
            </div>
          </div>}

          <div className="question-footer">
            <button className="ghost-button" onClick={backToList}><ArrowLeft size={17} /> {tr("Quitter", "خروج")}</button>
            <button className="primary-button" onClick={goNext} disabled={!answered}>
              {step + 1 >= QUESTIONS_PER_TEST ? tr("Voir mon résultat", "شاهد نتيجتي") : tr("Question suivante", "السؤال التالي")} <ArrowRight size={17} />
            </button>
          </div>
        </>}

        {question?.kind === "priority" && stage === "ready" && <div className={styles.hint}>
          <Play size={16} /> {tr("Lancez la scène pour voir les véhicules arriver au carrefour.", "شغل المشهد لترى المركبات تصل إلى التقاطع.")}
        </div>}
      </div>

      <aside className="practice-aside">
        <div className="tip-card">
          <span className="tip-icon"><ShieldCheck size={20} /></span>
          <h3>{tr("Conditions de l'examen", "ظروف الامتحان")}</h3>
          <p>{tr("24 questions, dont 16 panneaux et 8 situations, comme sur la page du livre. Il faut 20 bonnes réponses pour réussir.", "24 سؤالاً منها 16 إشارة و8 مواقف، كما في صفحة الكتاب. تحتاج 20 إجابة صحيحة للنجاح.")}</p>
          <div className="tip-divider" />
          <div className="tip-families">
            <span>△ <b>{tr("Danger", "خطر")}</b></span>
            <span>◯ <b>{tr("Interdiction", "منع")}</b></span>
            <span>● <b>{tr("Obligation", "إجبار")}</b></span>
          </div>
        </div>
        <div className="mini-score">
          <span className="stat-icon purple"><Target size={19} /></span>
          <div><small>{tr("Questions répondues", "الأسئلة المجابة")}</small><strong>{step + (answered ? 1 : 0)}/{QUESTIONS_PER_TEST}</strong></div>
        </div>
        <div className="mini-score">
          <span className="stat-icon blue"><Trophy size={19} /></span>
          <div><small>{tr("Meilleur score sur ce test", "أفضل نتيجة في هذا الاختبار")}</small><strong>{results[test.id]?.best ?? 0}/{QUESTIONS_PER_TEST}</strong></div>
        </div>
      </aside>
    </div>
  </div>;
}
