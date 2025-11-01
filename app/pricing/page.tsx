"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { Check, Sparkles, Zap } from "lucide-react";

export default function PricingPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState<string | null>(null);

  const handleSubscribe = async (tier: "MONTHLY" | "YEARLY") => {
    if (!session) {
      router.push("/auth/signin");
      return;
    }

    setIsLoading(tier);

    try {
      const response = await fetch("/api/stripe/create-checkout-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier }),
      });

      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        toast({
          title: "Error",
          description: "Failed to create checkout session",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setIsLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <nav className="flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2">
            <Sparkles className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold">InterviewPrep.ai</span>
          </Link>
          <div className="flex items-center space-x-4">
            {session ? (
              <Link href="/dashboard">
                <Button>Go to Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link href="/auth/signin">
                  <Button variant="ghost">Sign In</Button>
                </Link>
                <Link href="/auth/signup">
                  <Button>Sign Up</Button>
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>

      <main className="container mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Choose Your Plan
          </h1>
          <p className="text-xl text-muted-foreground">
            Start free, upgrade when you're ready
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Free Plan */}
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Free</CardTitle>
              <CardDescription className="text-3xl font-bold">
                $0<span className="text-sm font-normal">/forever</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                <li className="flex gap-2">
                  <Check className="h-5 w-5 text-primary flex-shrink-0" />
                  <span>1 Mock Interview</span>
                </li>
                <li className="flex gap-2">
                  <Check className="h-5 w-5 text-primary flex-shrink-0" />
                  <span>AI-Generated Questions</span>
                </li>
                <li className="flex gap-2">
                  <Check className="h-5 w-5 text-primary flex-shrink-0" />
                  <span>Interview Tips</span>
                </li>
                <li className="flex gap-2">
                  <Check className="h-5 w-5 text-primary flex-shrink-0" />
                  <span>Basic Feedback</span>
                </li>
              </ul>
              <Link href="/auth/signup">
                <Button variant="outline" className="w-full">
                  Get Started
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Monthly Plan */}
          <Card className="border-primary border-2 relative">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2">
              <span className="bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-semibold">
                Most Popular
              </span>
            </div>
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2">
                <Zap className="h-6 w-6 text-primary" />
                Pro Monthly
              </CardTitle>
              <CardDescription className="text-3xl font-bold">
                $19<span className="text-sm font-normal">/month</span>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                <li className="flex gap-2">
                  <Check className="h-5 w-5 text-primary flex-shrink-0" />
                  <span className="font-semibold">Unlimited Mock Interviews</span>
                </li>
                <li className="flex gap-2">
                  <Check className="h-5 w-5 text-primary flex-shrink-0" />
                  <span>Advanced AI Questions</span>
                </li>
                <li className="flex gap-2">
                  <Check className="h-5 w-5 text-primary flex-shrink-0" />
                  <span>Detailed Feedback & Scoring</span>
                </li>
                <li className="flex gap-2">
                  <Check className="h-5 w-5 text-primary flex-shrink-0" />
                  <span>Company-Specific Tips</span>
                </li>
                <li className="flex gap-2">
                  <Check className="h-5 w-5 text-primary flex-shrink-0" />
                  <span>Progress Tracking</span>
                </li>
                <li className="flex gap-2">
                  <Check className="h-5 w-5 text-primary flex-shrink-0" />
                  <span>Priority Support</span>
                </li>
              </ul>
              <Button
                className="w-full"
                onClick={() => handleSubscribe("MONTHLY")}
                disabled={isLoading === "MONTHLY"}
              >
                {isLoading === "MONTHLY" ? "Loading..." : "Subscribe Monthly"}
              </Button>
            </CardContent>
          </Card>

          {/* Yearly Plan */}
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Pro Yearly</CardTitle>
              <CardDescription>
                <div className="text-3xl font-bold">
                  $149<span className="text-sm font-normal">/year</span>
                </div>
                <div className="text-sm text-green-600 font-semibold mt-1">
                  Save $79 (35% off)
                </div>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                <li className="flex gap-2">
                  <Check className="h-5 w-5 text-primary flex-shrink-0" />
                  <span className="font-semibold">Everything in Pro Monthly</span>
                </li>
                <li className="flex gap-2">
                  <Check className="h-5 w-5 text-primary flex-shrink-0" />
                  <span>2 Months Free</span>
                </li>
                <li className="flex gap-2">
                  <Check className="h-5 w-5 text-primary flex-shrink-0" />
                  <span>Early Access to New Features</span>
                </li>
                <li className="flex gap-2">
                  <Check className="h-5 w-5 text-primary flex-shrink-0" />
                  <span>Premium Support</span>
                </li>
              </ul>
              <Button
                className="w-full"
                onClick={() => handleSubscribe("YEARLY")}
                disabled={isLoading === "YEARLY"}
              >
                {isLoading === "YEARLY" ? "Loading..." : "Subscribe Yearly"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* FAQ Section */}
        <div className="mt-20 max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Can I cancel anytime?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Yes! You can cancel your subscription at any time. You'll continue to have access
                  until the end of your billing period.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">What payment methods do you accept?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  We accept all major credit cards through our secure payment processor, Stripe.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">How does the free plan work?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  The free plan gives you access to one complete mock interview with AI-generated
                  questions and tips. It's perfect for trying out the platform before committing.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
