import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/db";
import { learnerProgress } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get("id");
  if (!id || !/^[a-zA-Z0-9_-]{8,100}$/.test(id)) return NextResponse.json({ error: "Invalid learner ID" }, { status: 400 });
  try {
    const [progress] = await getDb().select().from(learnerProgress).where(eq(learnerProgress.learnerId, id)).limit(1);
    return NextResponse.json(progress ?? { learnerId: id, completedSigns: [], completedScenarios: [], correctAnswers: 0, totalAnswers: 0 });
  } catch {
    return NextResponse.json({ error: "Progress unavailable" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { learnerId, completedSigns, completedScenarios, correctAnswers, totalAnswers } = body;
    const MAX_IDS = 500;
    const validIds = (value: unknown): value is string[] =>
      Array.isArray(value) && value.length <= MAX_IDS && value.every((s: unknown) => typeof s === "string" && s.length <= 100);
    if (typeof learnerId !== "string" || !/^[a-zA-Z0-9_-]{8,100}$/.test(learnerId) || !validIds(completedSigns) || !validIds(completedScenarios) || !Number.isInteger(correctAnswers) || !Number.isInteger(totalAnswers) || correctAnswers < 0 || totalAnswers < 0 || correctAnswers > totalAnswers || totalAnswers > 1_000_000) {
      return NextResponse.json({ error: "Invalid progress" }, { status: 400 });
    }
    const [saved] = await getDb().insert(learnerProgress).values({ learnerId, completedSigns, completedScenarios, correctAnswers, totalAnswers, updatedAt: new Date() }).onConflictDoUpdate({ target: learnerProgress.learnerId, set: { completedSigns, completedScenarios, correctAnswers, totalAnswers, updatedAt: new Date() } }).returning();
    return NextResponse.json(saved);
  } catch {
    return NextResponse.json({ error: "Could not save progress" }, { status: 500 });
  }
}
