import { NextResponse } from "next/server";
import { calculateReadinessScore } from "@/lib/scoring";

export async function POST(request: Request) {
  const payload = await request.json();
  const result = calculateReadinessScore(payload);
  return NextResponse.json(result);
}
