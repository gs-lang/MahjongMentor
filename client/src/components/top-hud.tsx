import { Heart, Star, Flame, Target } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { UserDailyStats } from "@shared/schema";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

export default function TopHUD() {
  const { data: user, isLoading: userLoading } = useCurrentUser();

  // Get user's daily stats for today
  const today = new Date().toISOString().split('T')[0];
  const { data: dailyStats, isLoading: statsLoading } = useQuery<UserDailyStats>({
    queryKey: [`/api/users/${user?.id}/daily-stats/${today}`],
    enabled: !!user?.id
  });

  // Calculate hearts remaining (5 max, subtract heartsUsed today)
  const heartsRemaining = Math.max(0, 5 - (dailyStats?.heartsUsed || 0));
  
  // Calculate daily progress (based on XP earned vs daily goal)
  const dailyGoal = user?.dailyGoalXp || 50; // Use user's goal or default to 50
  const dailyXP = dailyStats?.xpEarned || 0;
  const dailyProgress = Math.min(100, (dailyXP / dailyGoal) * 100);

  if (userLoading) {
    return (
      <div className="bg-card border-b border-border py-2 px-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-8 w-32" />
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="bg-card border-b border-border py-2 px-4">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-2 sm:gap-4 justify-between">
        {/* Left side - XP and Streak */}
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          {/* XP Display */}
          <div className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium" data-testid="text-xp">
            <Star className="w-4 h-4 mr-1 inline fill-primary" />
            <span>{user.xp || 0} XP</span>
          </div>

          {/* Streak */}
          <div className="bg-orange-500/10 text-orange-500 px-3 py-1 rounded-full text-sm font-medium" data-testid="text-streak">
            <Flame className="w-4 h-4 mr-1 inline fill-orange-500" />
            <span>{user.streak || 0}</span>
          </div>
        </div>

        {/* Center - Daily Progress */}
        <div className="flex items-center space-x-3 min-w-0 flex-1 max-w-xs">
          <Target className="w-4 h-4 text-muted-foreground shrink-0" />
          <div className="flex-1 min-w-0" data-testid="progress-daily">
            {statsLoading ? (
              <div className="space-y-1">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-2 w-full" />
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-muted-foreground">Daily Goal</span>
                  <span className="text-xs text-muted-foreground">{dailyXP}/{dailyGoal} XP</span>
                </div>
                <Progress value={dailyProgress} className="h-2" />
              </>
            )}
          </div>
        </div>

        {/* Right side - Hearts */}
        <div className="flex items-center space-x-1 shrink-0" data-testid="hearts-display">
          {statsLoading ? (
            <div className="flex items-center space-x-1">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="w-5 h-5 rounded-full" />
              ))}
              <Skeleton className="ml-2 h-4 w-8" />
            </div>
          ) : (
            <>
              {Array.from({ length: 5 }).map((_, index) => (
                <Heart
                  key={index}
                  className={`w-5 h-5 ${
                    index < heartsRemaining
                      ? "fill-red-500 text-red-500"
                      : "fill-muted text-muted-foreground"
                  }`}
                />
              ))}
              <span className="ml-2 text-sm text-muted-foreground">
                {heartsRemaining}/5
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  );
}