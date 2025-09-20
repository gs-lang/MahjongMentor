import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Download, Share } from "lucide-react";
import { Link } from "wouter";
import ProgressStats from "@/components/progress-stats";
import { type User, type UserAchievement, type Achievement } from "@shared/schema";
import { useCurrentUser } from "@/hooks/use-current-user";

export default function ProgressPage() {
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();

  const { data: achievements = [] } = useQuery<Achievement[]>({
    queryKey: ["/api/achievements"],
  });

  const { data: userAchievements = [] } = useQuery<UserAchievement[]>({
    queryKey: ["/api/users", currentUser?.id, "achievements"],
    enabled: !!currentUser?.id,
  });

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading progress...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">User Not Found</h1>
            <p className="text-muted-foreground mb-6">Unable to load user data.</p>
            <Link href="/">
              <Button>Return to Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Progress Header */}
      <div className="mb-8">
        <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>
        
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-progress-title">
              Your Progress
            </h1>
            <p className="text-muted-foreground">
              Track your mahjong learning journey and achievements
            </p>
          </div>
          
          <div className="flex space-x-3">
            <Button variant="secondary" data-testid="button-export">
              <Download className="w-4 h-4 mr-2" />
              Export Progress
            </Button>
            <Button variant="secondary" data-testid="button-share">
              <Share className="w-4 h-4 mr-2" />
              Share Achievement
            </Button>
          </div>
        </div>
      </div>

      {/* Progress Overview */}
      <Card className="mb-8 traditional-pattern">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold text-primary mb-2" data-testid="text-total-xp">
                {(currentUser.xp || 0).toLocaleString()}
              </div>
              <div className="text-sm text-muted-foreground">Total XP</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-secondary mb-2" data-testid="text-lessons-completed">
                {currentUser.completedLessons || 0}
              </div>
              <div className="text-sm text-muted-foreground">Lessons Completed</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-accent mb-2" data-testid="text-current-streak">
                {currentUser.streak || 0}
              </div>
              <div className="text-sm text-muted-foreground">Current Streak</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-foreground mb-2" data-testid="text-time-studied">
                {Math.round((currentUser.studyTime || 0) / 60)}h
              </div>
              <div className="text-sm text-muted-foreground">Time Studied</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Progress Stats */}
      <ProgressStats
        user={currentUser}
        userAchievements={userAchievements}
        achievements={achievements}
      />

      {/* Learning Goals */}
      <Card className="mt-8">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Learning Goals</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
              <div>
                <h4 className="font-medium text-foreground">Complete Intermediate Course</h4>
                <p className="text-sm text-muted-foreground">Master hand evaluation and scoring</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-primary">60%</div>
                <div className="text-xs text-muted-foreground">Progress</div>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
              <div>
                <h4 className="font-medium text-foreground">Achieve 98% Quiz Accuracy</h4>
                <p className="text-sm text-muted-foreground">Improve tile recognition speed</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-secondary">94%</div>
                <div className="text-xs text-muted-foreground">Current</div>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
              <div>
                <h4 className="font-medium text-foreground">30-Day Study Streak</h4>
                <p className="text-sm text-muted-foreground">Build consistent learning habits</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-accent">7</div>
                <div className="text-xs text-muted-foreground">Days</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
