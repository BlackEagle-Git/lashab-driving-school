"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, Trophy, XCircle } from "lucide-react";
import { getOptions, scenarios, signs } from "@/lib/curriculum";

type Props = { language: "fr" | "ar"; onExit: () => void };
const TOTAL_SIGNS = 16;
const TOTAL_SCENARIOS = 8;

/** A full practice paper: 16 sign-identification questions + 8 priority situations. */
export default function ExamPrep({ language, onExit }: Props) {
  const ar = language === "ar";
  const t = (fr: string, arabic: string) => ar ? arabic : fr;
  const [testNumber, setTestNumber] = useState<number | null>(null);
  const [cursor, setCursor] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string | number>>({});
  const [finished, setFinished] = useState(false);
  const tests = useMemo(() => Array.from({ length: 20 }, (_, n) => {
    // Rotate, rather than sample, to guarantee repeatable coverage across all papers.
    const panelItems = Array.from({ length: TOTAL_SIGNS }, (_, i) => signs[(n * 7 + i * 11) % signs.length]);
    const priorityPool = scenarios.filter(s => [2, 3, 6].includes(s.level));
    const sceneItems = Array.from({ length: TOTAL_SCENARIOS }, (_, i) => priorityPool[(n * 3 + i * 5) % priorityPool.length]);
    return { panelItems, sceneItems };
  }), []);
  const active = testNumber === null ? null : tests[testNumber - 1];
  const total = TOTAL_SIGNS + TOTAL_SCENARIOS;
  const item = active && cursor < TOTAL_SIGNS ? active.panelItems[cursor] : active?.sceneItems[cursor - TOTAL_SIGNS];
  const options = active && cursor < TOTAL_SIGNS && item ? getOptions(item as typeof signs[number], testNumber! * 100 + cursor) : [];
  const correctCount = active ? Object.entries(answers).reduce((sum, [key, value]) => {
    const index = Number(key);
    if (index < TOTAL_SIGNS) return sum + (value === active.panelItems[index].id ? 1 : 0);
    return sum + (value === active.sceneItems[index - TOTAL_SIGNS].answer ? 1 : 0);
  }, 0) : 0;
  const begin = (n: number) => { setTestNumber(n); setCursor(0); setAnswers({}); setFinished(false); };
  const choose = (answer: string | number) => { if (!(cursor in answers)) setAnswers(prev => ({ ...prev, [cursor]: answer })); };
  const advance = () => { if (cursor === total - 1) setFinished(true); else setCursor(c => c + 1); };
  const panel = Boolean(active && cursor < TOTAL_SIGNS);
  const selected = answers[cursor];
  const isCorrect = panel ? selected === (item as typeof signs[number])?.id : selected === (item as typeof scenarios[number])?.answer;
  const choices = panel ? options.map(o => ({ label: t(o.fr, o.ar), value: o.id })) : (item as typeof scenarios[number] | undefined)?.choices.map((o, i) => ({ label: t(o.fr, o.ar), value: i })) ?? [];

  return <main dir={ar ? "rtl" : "ltr"} style={{ maxWidth: 1040, margin: "0 auto", padding: "28px 18px 90px", color: "#182638" }}>
    <button onClick={active ? () => { setTestNumber(null); setFinished(false); } : onExit} style={backStyle}><ArrowLeft size={17}/>{t("Retour", "رجوع")}</button>
    <div style={{ margin: "28px 0" }}><div style={{ color: "#7861d8", fontSize: 12, fontWeight: 800, letterSpacing: 1.4 }}>{t("PRÉPARATION À L’EXAMEN", "التحضير للامتحان")}</div><h1 style={{ fontSize: "clamp(28px,5vw,42px)", margin: "8px 0" }}>{t("Choisissez votre test", "اختر اختبارك")}</h1><p style={{ color: "#65748a" }}>{t("20 tests · 16 panneaux et 8 situations de priorité par test", "20 اختباراً · 16 إشارة و8 حالات أسبقية في كل اختبار")}</p></div>
    {!active ? <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 14 }}>{tests.map((_, i) => <button key={i} onClick={() => begin(i + 1)} style={cardStyle}><span style={{ color: "#7861d8", fontWeight: 800 }}>{t("TEST", "اختبار")} {String(i + 1).padStart(2, "0")}</span><strong style={{ display: "block", fontSize: 20, margin: "13px 0 7px" }}>{t("24 questions", "24 سؤالاً")}</strong><span style={{ color: "#69788c" }}>{t("Démarrer le test", "ابدأ الاختبار")} →</span></button>)}</div> : finished ? <section style={cardStyle}><Trophy size={40} color="#f2a83b"/><h2>{t("Test terminé", "انتهى الاختبار")} {testNumber}</h2><p style={{ fontSize: 22, fontWeight: 800 }}>{correctCount} / {total}</p><p>{t("Panneaux", "الإشارات")}: {Object.entries(answers).filter(([k,v]) => Number(k)<16 && v===active.panelItems[Number(k)].id).length}/16 · {t("Priorités", "الأسبقية")}: {Object.entries(answers).filter(([k,v])=>Number(k)>=16 && v===active.sceneItems[Number(k)-16].answer).length}/8</p><button style={primaryStyle} onClick={() => begin(testNumber!)}><RotateCcw size={16}/> {t("Recommencer", "أعد الاختبار")}</button> <button style={backStyle} onClick={() => setTestNumber(null)}>{t("Choisir un autre test", "اختر اختباراً آخر")}</button></section> : item ? <section style={cardStyle}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}><b>{t("TEST", "اختبار")} {testNumber} · {panel ? t("Panneaux", "الإشارات") : t("Priorités", "الأسبقية")}</b><span>{cursor + 1} / {total}</span></div><div style={{ height: 7, background: "#edf0f5", borderRadius: 8, margin: "15px 0 24px" }}><i style={{ display: "block", width: `${(cursor + 1) / total * 100}%`, background: "#7861d8", height: "100%", borderRadius: 8 }}/></div>
      {panel ? <><p style={{ fontWeight: 700 }}>{t("Quel est le nom de ce panneau ?", "ما اسم هذه الإشارة؟")}</p><div style={{ display: "grid", placeItems: "center", background: "#f6f7fb", borderRadius: 18, minHeight: 230, margin: "18px 0" }}><img src={(item as typeof signs[number]).icon} alt={t("Panneau à identifier", "إشارة للتعرف عليها")} style={{ width: 150, height: 150, objectFit: "contain" }}/></div></> : <><h2 style={{ fontSize: 23 }}>{t((item as typeof scenarios[number]).title, (item as typeof scenarios[number]).titleAr)}</h2><p style={{ color: "#56657a", lineHeight: 1.7 }}>{t((item as typeof scenarios[number]).situation, (item as typeof scenarios[number]).situationAr)}</p><h3>{t((item as typeof scenarios[number]).question, (item as typeof scenarios[number]).questionAr)}</h3></>}
      <div style={{ display: "grid", gap: 10 }}>{choices.map((choice, i) => {const correct = panel ? choice.value === (item as typeof signs[number]).id : choice.value === (item as typeof scenarios[number]).answer; const chosen = selected === choice.value; return <button key={String(choice.value)} disabled={selected !== undefined} onClick={() => choose(choice.value)} style={{ ...optionStyle, borderColor: selected !== undefined && correct ? "#34a77a" : chosen ? "#e36b68" : "#e4e8ef", background: selected !== undefined && correct ? "#effaf5" : chosen ? "#fff4f3" : "white" }}><span>{String.fromCharCode(65+i)}.</span> {choice.label} {selected !== undefined && correct ? <CheckCircle2 size={19}/> : chosen ? <XCircle size={19}/> : null}</button>})}</div>
      {selected !== undefined && <p style={{ color: isCorrect ? "#20845a" : "#c84e4a", fontWeight: 700 }}>{isCorrect ? t("Bonne réponse !", "إجابة صحيحة!") : t("Réponse incorrecte.", "إجابة غير صحيحة.")}</p>}
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 20 }}><span>{Object.keys(answers).length} {t("réponses données", "إجابات")}</span><button disabled={selected === undefined} onClick={advance} style={{ ...primaryStyle, opacity: selected === undefined ? .5 : 1 }}>{cursor === total - 1 ? t("Terminer", "إنهاء") : t("Suivant", "التالي")} <ArrowRight size={16}/></button></div>
    </section> : null}
  </main>;
}
const backStyle: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: 8, border: 0, background: "transparent", color: "#536176", cursor: "pointer", padding: 10, fontWeight: 700 };
const cardStyle: React.CSSProperties = { background: "white", border: "1px solid #e8ebf1", borderRadius: 20, padding: 24, boxShadow: "0 12px 35px #1b2c4510" };
const optionStyle: React.CSSProperties = { display: "flex", alignItems: "center", gap: 12, textAlign: "start", border: "1px solid", borderRadius: 12, padding: "14px 16px", cursor: "pointer", color: "#24344b", font: "inherit" };
const primaryStyle: React.CSSProperties = { display: "inline-flex", alignItems: "center", gap: 8, border: 0, borderRadius: 10, padding: "12px 16px", background: "#7058d5", color: "white", cursor: "pointer", fontWeight: 700 };
