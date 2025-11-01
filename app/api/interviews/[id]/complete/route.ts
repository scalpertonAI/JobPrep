import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const interview = await db.interview.findUnique({
      where: { id: params.id },
    });

    if (!interview || interview.userId !== session.user.id) {
      return NextResponse.json({ error: "Interview not found" }, { status: 404 });
    }

    // Calculate overall score
    const responses = (interview.responses as any) || { answers: [] };
    const scores = responses.answers
      .filter((a: any) => a?.evaluation?.score)
      .map((a: any) => a.evaluation.score);

    const averageScore = scores.length > 0
      ? Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length)
      : 0;

    const updatedInterview = await db.interview.update({
      where: { id: params.id },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
        score: averageScore,
      },
    });

    return NextResponse.json({ interview: updatedInterview });
  } catch (error) {
    console.error("Complete interview error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
