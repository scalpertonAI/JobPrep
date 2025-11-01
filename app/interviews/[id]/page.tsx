"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { ArrowLeft, Sparkles, CheckCircle2, Lightbulb } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface Question {
  question: string;
  category: string;
  difficulty: string;
  suggestedAnswer: string;
}

interface Interview {
  id: string;
  company: string;
  jobTitle: string;
  jobDescription: string;
  status: string;
  questions: { questions: Question[] };
  tips: any;
  responses?: { answers: any[] };
  score?: number;
}

export default function InterviewDetailPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const [interview, setInterview] = useState<Interview | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"questions" | "tips">("questions");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userResponse, setUserResponse] = useState("");
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<any>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    } else if (status === "authenticated") {
      loadInterview();
    }
  }, [status]);

  const loadInterview = async () => {
    try {
      const response = await fetch(`/api/interviews`);
      const data = await response.json();
      const foundInterview = data.interviews.find((i: Interview) => i.id === params.id);

      if (foundInterview) {
        setInterview(foundInterview);
      } else {
        toast({
          title: "Error",
          description: "Interview not found",
          variant: "destructive",
        });
        router.push("/dashboard");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load interview",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEvaluateResponse = async () => {
    if (!userResponse.trim() || !interview) return;

    setIsEvaluating(true);
    try {
      const response = await fetch(`/api/interviews/${interview.id}/evaluate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionIndex: currentQuestionIndex,
          userResponse,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        toast({
          title: "Error",
          description: data.error || "Failed to evaluate response",
          variant: "destructive",
        });
        return;
      }

      setEvaluation(data.evaluation);
      toast({
        title: "Response Evaluated",
        description: "Check your feedback below",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleNextQuestion = () => {
    if (interview && currentQuestionIndex < interview.questions.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setUserResponse("");
      setEvaluation(null);
    }
  };

  const handleCompleteInterview = async () => {
    if (!interview) return;

    try {
      const response = await fetch(`/api/interviews/${interview.id}/complete`, {
        method: "POST",
      });

      if (response.ok) {
        toast({
          title: "Interview Completed!",
          description: "Great job! Check your dashboard for results.",
        });
        router.push("/dashboard");
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to complete interview",
        variant: "destructive",
      });
    }
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (!interview) {
    return null;
  }

  const currentQuestion = interview.questions?.questions?.[currentQuestionIndex];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <nav className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sparkles className="h-8 w-8 text-primary" />
              <span className="text-2xl font-bold">InterviewPrep.ai</span>
            </div>
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-5xl">
        {/* Interview Header */}
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">{interview.jobTitle}</CardTitle>
                <CardDescription className="text-lg">{interview.company}</CardDescription>
              </div>
              <Badge variant={interview.status === "COMPLETED" ? "default" : "secondary"}>
                {interview.status}
              </Badge>
            </div>
          </CardHeader>
        </Card>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <Button
            variant={activeTab === "questions" ? "default" : "outline"}
            onClick={() => setActiveTab("questions")}
          >
            Mock Interview
          </Button>
          <Button
            variant={activeTab === "tips" ? "default" : "outline"}
            onClick={() => setActiveTab("tips")}
          >
            <Lightbulb className="h-4 w-4 mr-2" />
            Interview Tips
          </Button>
        </div>

        {/* Content */}
        {activeTab === "questions" && currentQuestion && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="outline">{currentQuestion.category}</Badge>
                  <span className="text-sm text-muted-foreground">
                    Question {currentQuestionIndex + 1} of {interview.questions.questions.length}
                  </span>
                </div>
                <CardTitle className="text-xl">{currentQuestion.question}</CardTitle>
                <CardDescription>
                  Difficulty: {currentQuestion.difficulty}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Your Answer:</label>
                  <Textarea
                    placeholder="Type your response here..."
                    value={userResponse}
                    onChange={(e) => setUserResponse(e.target.value)}
                    className="min-h-[150px]"
                    disabled={interview.status === "COMPLETED"}
                  />
                </div>

                {interview.status !== "COMPLETED" && (
                  <div className="flex gap-2">
                    <Button
                      onClick={handleEvaluateResponse}
                      disabled={!userResponse.trim() || isEvaluating}
                    >
                      {isEvaluating ? "Evaluating..." : "Get Feedback"}
                    </Button>
                    {evaluation && currentQuestionIndex < interview.questions.questions.length - 1 && (
                      <Button variant="outline" onClick={handleNextQuestion}>
                        Next Question
                      </Button>
                    )}
                    {evaluation && currentQuestionIndex === interview.questions.questions.length - 1 && (
                      <Button variant="default" onClick={handleCompleteInterview}>
                        Complete Interview
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {evaluation && (
              <Card className="border-primary">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    AI Feedback (Score: {evaluation.score}/10)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">Feedback:</h4>
                    <p className="text-muted-foreground">{evaluation.feedback}</p>
                  </div>

                  {evaluation.strengths?.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2">Strengths:</h4>
                      <ul className="list-disc list-inside space-y-1">
                        {evaluation.strengths.map((strength: string, i: number) => (
                          <li key={i} className="text-muted-foreground">{strength}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {evaluation.improvements?.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2">Areas to Improve:</h4>
                      <ul className="list-disc list-inside space-y-1">
                        {evaluation.improvements.map((improvement: string, i: number) => (
                          <li key={i} className="text-muted-foreground">{improvement}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {evaluation.betterAnswer && (
                    <div>
                      <h4 className="font-semibold mb-2">Suggested Answer:</h4>
                      <p className="text-muted-foreground italic">{evaluation.betterAnswer}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {activeTab === "tips" && interview.tips && (
          <div className="space-y-6">
            {Object.entries(interview.tips).map(([category, tips]) => (
              <Card key={category}>
                <CardHeader>
                  <CardTitle className="capitalize">
                    {category.replace(/([A-Z])/g, " $1").trim()}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {Array.isArray(tips) && tips.map((tip: string, i: number) => (
                      <li key={i} className="flex gap-2">
                        <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
