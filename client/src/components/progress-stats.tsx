import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Clock, Medal, Star, Flame, GraduationCap } from "lucide-react";
import { type User, type UserAchievement, type Achievement } from "@shared/schema";

interface ProgressStatsProps {
  user: User;
  userAchievements: UserAchievement[];
  achievements: Achievement[];
}

export default function ProgressStats({ user, userAchievements, achievements }: ProgressStatsProps) {
  const courseProgress = Math.round(((user.completedLessons || 0) / 26) * 100);
  
  const recentAchievements = [
    {
      id: "recent-1",
      name: "Tile Master",
      description: "Correctly identified 100 tiles in a row",
      icon: Star,
      timeAgo: "2 days ago"
    },
    {
      id: "recent-2", 
      name: "Week Warrior",
      description: "Completed lessons for 7 days straight",
      icon: Flame,
      timeAgo: "1 week ago"
    },
    {
      id: "recent-3",
      name: "Quick Learner", 
      description: "Completed Basic Tiles module in under 2 hours",
      icon: GraduationCap,
      timeAgo: "2 weeks ago"
    }
  ];

  return (
    <section className="mb-8">
      <h3 className="text-xl font-semibold text-foreground mb-6" data-testid="text-progress-title">
        Your Progress
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Course Progress */}
        <Card>
          <CardContent className="p-6 text-center">
            <div className="relative w-16 h-16 mx-auto mb-4">
              <svg className="progress-ring w-16 h-16" viewBox="0 0 60 60">
                <circle 
                  cx="30" 
                  cy="30" 
                  r="25" 
                  stroke="currentColor" 
                  strokeWidth="4" 
                  fill="none" 
                  className="text-muted"
                />
                <circle 
                  cx="30" 
                  cy="30" 
                  r="25" 
                  stroke="currentColor" 
                  strokeWidth="4" 
                  fill="none" 
                  className="text-primary" 
                  strokeDasharray="157" 
                  strokeDashoffset={157 - (157 * courseProgress / 100)}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-lg font-bold text-foreground" data-testid="text-course-progress">
                  {courseProgress}%
                </span>
              </div>
            </div>
            <h4 className="text-sm font-medium text-foreground mb-1">Course Progress</h4>
            <p className="text-xs text-muted-foreground">
              {user.completedLessons || 0} of 26 lessons completed
            </p>
          </CardContent>
        </Card>

        {/* Quiz Accuracy */}
        <Card>
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-secondary/20 text-secondary rounded-full flex items-center justify-center">
              <Trophy className="w-8 h-8" />
            </div>
            <h4 className="text-sm font-medium text-foreground mb-1">Quiz Accuracy</h4>
            <p className="text-2xl font-bold text-secondary mb-1" data-testid="text-accuracy">
              {user.accuracy}%
            </p>
            <p className="text-xs text-muted-foreground">Last 50 questions</p>
          </CardContent>
        </Card>

        {/* Study Time */}
        <Card>
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-accent/20 text-accent rounded-full flex items-center justify-center">
              <Clock className="w-8 h-8" />
            </div>
            <h4 className="text-sm font-medium text-foreground mb-1">Study Time</h4>
            <p className="text-2xl font-bold text-accent mb-1" data-testid="text-study-time">
              {((user.studyTime || 0) / 60).toFixed(1)}h
            </p>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        {/* Achievements */}
        <Card>
          <CardContent className="p-6 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-primary/20 text-primary rounded-full flex items-center justify-center">
              <Medal className="w-8 h-8" />
            </div>
            <h4 className="text-sm font-medium text-foreground mb-1">Achievements</h4>
            <p className="text-2xl font-bold text-primary mb-1" data-testid="text-achievements">
              {userAchievements.length}
            </p>
            <p className="text-xs text-muted-foreground">Badges earned</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Achievements */}
      <Card className="mt-6">
        <CardContent className="p-6">
          <h4 className="text-lg font-medium text-foreground mb-4">Recent Achievements</h4>
          <div className="space-y-3">
            {recentAchievements.map((achievement) => (
              <div 
                key={achievement.id}
                className="flex items-center space-x-3 p-3 bg-muted/30 rounded-lg"
                data-testid={`achievement-${achievement.id}`}
              >
                <div className="w-10 h-10 bg-accent text-accent-foreground rounded-full flex items-center justify-center">
                  <achievement.icon className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <h5 className="font-medium text-foreground">{achievement.name}</h5>
                  <p className="text-sm text-muted-foreground">{achievement.description}</p>
                </div>
                <div className="text-xs text-muted-foreground">{achievement.timeAgo}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
