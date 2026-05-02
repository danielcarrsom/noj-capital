import { NextResponse } from "next/server";

const resources = [
  {
    id: "1",
    category: "Financial documents",
    title: "Financial Statements for Seed Startups",
    difficulty: "beginner",
    tags: ["financials", "accounting"],
    contentLink: "https://example.com/finstatements"
  },
  {
    id: "2",
    category: "Legal documents",
    title: "How to Organize Incorporation Files",
    difficulty: "intermediate",
    tags: ["legal", "compliance"],
    contentLink: "https://example.com/incorporation"
  }
];

export async function GET() {
  return NextResponse.json({ data: resources });
}
