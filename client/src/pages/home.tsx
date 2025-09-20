import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import SkillTree from "@/components/skill-tree";
import { type UserProgress } from "@shared/schema";
import { useState } from "react";
import { useCurrentUser } from "@/hooks/use-current-user";
import { 
  Target, 
  Flame, 
  Trophy,
  BookOpen,
  Brain,
  Gamepad2,
  Zap
} from "lucide-react";

export default function Home() {
  const { data: currentUser, isLoading: userLoading } = useCurrentUser();

  // Get user progress to show some achievements
  const { data: userProgress } = useQuery<UserProgress[]>({
    queryKey: [`/api/users/${currentUser?.id}/progress`],
    enabled: !!currentUser?.id
  });

  // Calculate completion stats
  const completedLessons = userProgress?.filter(p => p.completed).length || 0;
  const totalProgress = userProgress?.length || 0;
  const overallProgress = totalProgress > 0 ? (completedLessons / totalProgress) * 100 : 0;

  if (userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your learning path...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Banner */}
      <section className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl p-6 mb-8" data-testid="welcome-banner">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center">
          <div>
            <h1 className="text-3xl font-bold text-pink-500 mb-2" data-testid="text-welcome">
              Welcome back, {currentUser?.username || 'Student'}!
            </h1>
            <p className="text-green-600 text-lg">
              Continue your mahjong journey. Keep up the great work!
            </p>
          </div>
          <div className="mt-4 lg:mt-0 flex items-center space-x-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-500 flex items-center justify-center" data-testid="text-streak">
                <Flame className="w-6 h-6 mr-1" />
                {currentUser?.streak || 0}
              </div>
              <div className="text-sm font-bold text-gray-800 dark:text-gray-200">Day Streak</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary flex items-center justify-center" data-testid="text-completed-lessons">
                <Trophy className="w-6 h-6 mr-1" />
                {completedLessons}
              </div>
              <div className="text-sm font-bold text-gray-800 dark:text-gray-200">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 flex items-center justify-center" data-testid="text-accuracy">
                <Target className="w-6 h-6 mr-1" />
                {currentUser?.accuracy || 0}%
              </div>
              <div className="text-sm font-bold text-gray-800 dark:text-gray-200">Accuracy</div>
            </div>
          </div>
        </div>
        
        {/* Progress Bar */}
        {totalProgress > 0 && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-foreground">Overall Progress</span>
              <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                {completedLessons} of {totalProgress} lessons completed
              </span>
            </div>
            <Progress value={overallProgress} className="h-3" data-testid="progress-overall" />
          </div>
        )}
      </section>

      {/* Quick Action Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card className="hover:shadow-md transition-shadow cursor-pointer" data-testid="card-continue">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <div className="bg-primary/10 p-2 rounded-lg">
                <BookOpen className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Continue Learning</h3>
                <p className="text-sm text-muted-foreground">Pick up where you left off</p>
              </div>
            </div>
          </CardHeader>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer" data-testid="card-practice">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <div className="bg-orange-500/10 p-2 rounded-lg">
                <Brain className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <h3 className="font-semibold">Practice Mode</h3>
                <p className="text-sm text-muted-foreground">Test your knowledge</p>
              </div>
            </div>
          </CardHeader>
        </Card>

        <Card className="hover:shadow-md transition-shadow cursor-pointer" data-testid="card-simulator">
          <CardHeader className="pb-3">
            <div className="flex items-center space-x-2">
              <div className="bg-green-500/10 p-2 rounded-lg">
                <Gamepad2 className="w-5 h-5 text-green-500" />
              </div>
              <div>
                <h3 className="font-semibold">Game Simulator</h3>
                <p className="text-sm text-muted-foreground">Play a full game</p>
              </div>
            </div>
          </CardHeader>
        </Card>
      </section>

      {/* Skill Tree Section */}
      <section className="mb-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-2">Your Learning Path</h2>
          <p className="text-gray-800 dark:text-gray-200 font-medium text-lg">
            Master mahjong step by step. Complete skills to unlock new challenges!
          </p>
        </div>
        
        <div className="bg-card rounded-xl border border-border p-8">
          <SkillTree />
        </div>
      </section>

      {/* Achievement Highlights */}
      <section className="mb-8">
        <h3 className="text-xl font-semibold text-foreground mb-4">Recent Achievements</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {currentUser?.streak && currentUser.streak >= 3 && (
            <Card data-testid="achievement-streak">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="bg-orange-500/10 p-2 rounded-full">
                    <Flame className="w-5 h-5 text-orange-500" />
                  </div>
                  <div>
                    <h4 className="font-medium">Fire Streak!</h4>
                    <p className="text-sm text-muted-foreground">
                      {currentUser.streak} days in a row
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
          
          {completedLessons >= 5 && (
            <Card data-testid="achievement-lessons">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="bg-primary/10 p-2 rounded-full">
                    <Trophy className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium">Scholar</h4>
                    <p className="text-sm text-muted-foreground">
                      Completed {completedLessons} lessons
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
          
          {currentUser?.accuracy && currentUser.accuracy >= 90 && (
            <Card data-testid="achievement-accuracy">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <div className="bg-green-500/10 p-2 rounded-full">
                    <Target className="w-5 h-5 text-green-500" />
                  </div>
                  <div>
                    <h4 className="font-medium">Sharp Shooter</h4>
                    <p className="text-sm text-muted-foreground">
                      {currentUser.accuracy}% accuracy
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </section>
    </main>
  );
}
