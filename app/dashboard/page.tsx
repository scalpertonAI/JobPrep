"use client";

import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Plus, LogOut, User, BookOpen } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Interview {
  id: string;
  company: string;
  jobTitle: string;
  status: string;
  score?: number;
  createdAt: string;
  completedAt?: string;
}

interface UserProfile {
  subscriptionTier: string;
  subscriptionStatus?: string;
  email: string;
  name?: string;
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/auth/signin");
    }
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") {
      loadData();
    }
  }, [status]);

  const loadData = async () => {
    try {
      const [interviewsRes, profileRes] = await Promise.all([
        fetch("/api/interviews"),
        fetch("/api/user/profile"),
      ]);

      const interviewsData = await interviewsRes.json();
      const profileData = await profileRes.json();

      setInterviews(interviewsData.interviews || []);
      setUser(profileData.user);
    } catch (error) {
      console.error("Failed to load data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const canCreateInterview = () => {
    if (!user) return false;
    if (user.subscriptionTier === "FREE") {
      const completedCount = interviews.filter(i => i.status === "COMPLETED").length;
      return completedCount < 1;
    }
    return true;
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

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
            <div className="flex items-center space-x-4">
              <Link href="/profile">
                <Button variant="ghost" size="sm">
                  <User className="h-4 w-4 mr-2" />
                  Profile
                </Button>
              </Link>
              <Button variant="ghost" size="sm" onClick={() => signOut({ callbackUrl: "/" })}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome back, {session?.user?.name || "there"}!</h1>
          <div className="flex items-center gap-4">
            <p className="text-muted-foreground">
              {user?.subscriptionTier === "FREE"
                ? "Free Plan - 1 Mock Interview"
                : `${user?.subscriptionTier} Plan - Unlimited Interviews`}
            </p>
            {user?.subscriptionTier === "FREE" && (
              <Link href="/pricing">
                <Button size="sm" variant="outline">
                  Upgrade to Pro
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Start New Interview Prep</CardTitle>
              <CardDescription>
                Create a personalized interview preparation session
              </CardDescription>
            </CardHeader>
            <CardContent>
              {canCreateInterview() ? (
                <Link href="/interviews/new">
                  <Button className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Create New Interview
                  </Button>
                </Link>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    You've used your free interview. Upgrade to continue!
                  </p>
                  <Link href="/pricing">
                    <Button className="w-full">Upgrade Now</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Interview Statistics</CardTitle>
              <CardDescription>Your progress at a glance</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Interviews:</span>
                <span className="font-semibold">{interviews.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Completed:</span>
                <span className="font-semibold">
                  {interviews.filter(i => i.status === "COMPLETED").length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Average Score:</span>
                <span className="font-semibold">
                  {interviews.filter(i => i.score).length > 0
                    ? Math.round(
                        interviews
                          .filter(i => i.score)
                          .reduce((sum, i) => sum + (i.score || 0), 0) /
                          interviews.filter(i => i.score).length
                      )
                    : "N/A"}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Interview History */}
        <Card>
          <CardHeader>
            <CardTitle>Your Interview Preparations</CardTitle>
            <CardDescription>
              View and continue your interview prep sessions
            </CardDescription>
          </CardHeader>
          <CardContent>
            {interviews.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No interviews yet. Start your first one above!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {interviews.map((interview) => (
                  <Link key={interview.id} href={`/interviews/${interview.id}`}>
                    <Card className="hover:bg-accent transition-colors cursor-pointer">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold">{interview.jobTitle}</h3>
                            <p className="text-sm text-muted-foreground">
                              {interview.company}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Created {formatDate(interview.createdAt)}
                            </p>
                          </div>
                          <div className="flex items-center gap-4">
                            {interview.score && (
                              <div className="text-center">
                                <div className="text-2xl font-bold text-primary">
                                  {interview.score}
                                </div>
                                <div className="text-xs text-muted-foreground">Score</div>
                              </div>
                            )}
                            <Badge
                              variant={
                                interview.status === "COMPLETED"
                                  ? "default"
                                  : interview.status === "IN_PROGRESS"
                                  ? "secondary"
                                  : "outline"
                              }
                            >
                              {interview.status}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
