import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { generateInterviewQuestions, generateInterviewTips } from "@/lib/openai";
import { z } from "zod";

const interviewSchema = z.object({
  company: z.string().min(1),
  jobTitle: z.string().min(1),
  jobDescription: z.string().min(1),
  resume: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { company, jobTitle, jobDescription, resume } = interviewSchema.parse(body);

    // Check user's subscription tier and interview count
    const user = await db.user.findUnique({
      where: { id: session.user.id },
      include: {
        interviews: {
          where: {
            status: "COMPLETED",
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Free users get 1 interview, paid users get unlimited
    if (user.subscriptionTier === "FREE" && user.interviews.length >= 1) {
      return NextResponse.json(
        { error: "Free plan limit reached. Upgrade to continue." },
        { status: 403 }
      );
    }

    // Generate questions and tips using OpenAI
    const [questions, tips] = await Promise.all([
      generateInterviewQuestions(company, jobTitle, jobDescription, resume || user.resume || undefined),
      generateInterviewTips(company, jobTitle, jobDescription, resume || user.resume || undefined),
    ]);

    // Create interview record
    const interview = await db.interview.create({
      data: {
        userId: session.user.id,
        company,
        jobTitle,
        jobDescription,
        resume: resume || user.resume,
        questions,
        tips,
        status: "DRAFT",
      },
    });

    return NextResponse.json({ interview });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 });
    }

    console.error("Interview creation error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const interviews = await db.interview.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ interviews });
  } catch (error) {
    console.error("Get interviews error:", error);
    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}
