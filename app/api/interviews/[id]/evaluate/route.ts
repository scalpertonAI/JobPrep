import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { evaluateInterviewResponse } from "@/lib/openai";
import { z } from "zod";

const evaluateSchema = z.object({
  questionIndex: z.number(),
  userResponse: z.string().min(1),
});

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { questionIndex, userResponse } = evaluateSchema.parse(body);

    const interview = await db.interview.findUnique({
      where: { id: params.id },
    });

    if (!interview || interview.userId !== session.user.id) {
      return NextResponse.json({ error: "Interview not found" }, { status: 404 });
    }

    const questions = interview.questions as any;
    if (!questions.questions || !questions.questions[questionIndex]) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    const question = questions.questions[questionIndex];

    // Evaluate the response using OpenAI
    const evaluation = await evaluateInterviewResponse(
      question.question,
      userResponse,
      {
        company: interview.company,
        jobTitle: interview.jobTitle,
        jobDescription: interview.jobDescription,
      }
    );

    // Store the response and evaluation
    const responses = (interview.responses as any) || { answers: [] };
    responses.answers[questionIndex] = {
      question: question.question,
      userResponse,
      evaluation,
    };

    await db.interview.update({
      where: { id: params.id },
      data: {
        responses,
        status: "IN_PROGRESS",
      },
    });

    return NextResponse.json({ evaluation });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }

    console.error("Evaluation error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
