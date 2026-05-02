import { NextResponse } from "next/server";
import { calculateMatchScore } from "@/lib/matching";

export async function POST(request: Request) {
  const { investor, founder } = await request.json();
  const score = calculateMatchScore(investor, founder);
  return NextResponse.json({ score });
}
