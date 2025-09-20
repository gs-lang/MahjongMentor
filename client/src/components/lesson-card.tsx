import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, CheckCircle, Lock, Play } from "lucide-react";
import { Link } from "wouter";
import { type Lesson } from "@shared/schema";
import { cn } from "@/lib/utils";

interface LessonCardProps {
  lesson: Lesson;
  isCompleted?: boolean;
  isCurrent?: boolean;
  isLocked?: boolean;
  progress?: number;
}

export default function LessonCard({ 
  lesson, 
  isCompleted = false, 
  isCurrent = false, 
  isLocked = false,
  progress = 0 
}: LessonCardProps) {
  const getIcon = () => {
    switch (lesson.category) {
      case "tiles":
        return "fas fa-th-large";
      case "recognition":
        return "fas fa-puzzle-piece";
      case "strategy":
        return "fas fa-hand-paper";
      default:
        return "fas fa-book";
    }
  };

  const getStatusBadge = () => {
    if (isCompleted) {
      return (
        <Badge className="bg-secondary text-secondary-foreground" data-testid="badge-completed">
          COMPLETED
        </Badge>
      );
    }
    if (isCurrent) {
      return (
        <Badge className="bg-accent text-accent-foreground" data-testid="badge-current">
          CURRENT
        </Badge>
      );
    }
    if (isLocked) {
      return (
        <Badge variant="secondary" data-testid="badge-locked">
          LOCKED
        </Badge>
      );
    }
    return null;
  };

  const getActionButton = () => {
    if (isLocked) {
      return (
        <span className="text-muted-foreground text-sm">Complete previous</span>
      );
    }
    if (isCompleted) {
      return (
        <Link href={`/lesson/${lesson.id}`}>
          <Button variant="ghost" size="sm" data-testid="button-review">
            Review
          </Button>
        </Link>
      );
    }
    return (
      <Link href={`/lesson/${lesson.id}`}>
        <Button className="bg-primary text-primary-foreground hover:bg-primary/90" size="sm" data-testid="button-continue">
          {isCurrent ? "Continue" : "Start"}
        </Button>
      </Link>
    );
  };

  return (
    <Card className={cn(
      "hover:shadow-lg transition-shadow",
      isCurrent && "border-2 border-primary",
      isLocked && "opacity-60"
    )} data-testid={`card-lesson-${lesson.id}`}>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between mb-4">
          <div className={cn(
            "w-12 h-12 rounded-lg flex items-center justify-center",
            isCompleted && "bg-primary/10 text-primary",
            isCurrent && "bg-accent/20 text-accent",
            isLocked && "bg-muted text-muted-foreground"
          )}>
            <i className={`${getIcon()} text-xl`} />
          </div>
          {getStatusBadge()}
        </div>
        
        <h4 className="text-lg font-semibold text-foreground mb-2" data-testid={`text-lesson-title-${lesson.id}`}>
          {lesson.title}
        </h4>
        <p className="text-muted-foreground text-sm mb-4" data-testid={`text-lesson-description-${lesson.id}`}>
          {lesson.description}
        </p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className={cn(
              "w-4 h-4 rounded-full",
              isCompleted && "bg-secondary",
              isCurrent && "bg-accent",
              isLocked && "bg-muted"
            )} />
            <span className="text-sm text-muted-foreground">
              {isCompleted ? "5/5 lessons" : `${progress}/5 lessons`}
            </span>
          </div>
          {getActionButton()}
        </div>
        
        {lesson.estimatedTime && (
          <div className="flex items-center mt-2 text-xs text-muted-foreground">
            <Clock className="w-3 h-3 mr-1" />
            <span>{lesson.estimatedTime} min</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
