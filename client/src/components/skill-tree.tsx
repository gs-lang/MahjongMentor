import { useQuery } from "@tanstack/react-query";
import { Skill, UserProgress } from "@shared/schema";
import { useCurrentUser } from "@/hooks/use-current-user";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  BookOpen, 
  Lock, 
  Star, 
  CheckCircle2, 
  Trophy,
  Brain,
  Gamepad2,
  Target,
  Zap
} from "lucide-react";
import { Link } from "wouter";

interface SkillNodeProps {
  skill: Skill;
  userProgress?: UserProgress[];
  isUnlocked: boolean;
  completionPercentage: number;
}

function SkillNode({ skill, userProgress, isUnlocked, completionPercentage }: SkillNodeProps) {
  const getSkillIcon = (iconName: string) => {
    const icons = {
      book: BookOpen,
      brain: Brain,
      gamepad: Gamepad2,
      target: Target,
      star: Star,
      trophy: Trophy,
      zap: Zap,
    };
    const IconComponent = icons[iconName as keyof typeof icons] || BookOpen;
    return IconComponent;
  };

  const IconComponent = getSkillIcon(skill.icon || "book");

  const getSkillStatus = () => {
    if (!isUnlocked) return "locked";
    if (completionPercentage >= 100) return "completed";
    if (completionPercentage > 0) return "in-progress";
    return "available";
  };

  const status = getSkillStatus();

  const getStatusColors = () => {
    switch (status) {
      case "completed":
        return "bg-green-500 text-white border-green-600 hover:bg-green-600";
      case "in-progress":
        return "bg-primary text-primary-foreground border-primary hover:bg-primary/90";
      case "available":
        return "bg-card text-foreground border-border hover:bg-accent hover:text-accent-foreground";
      case "locked":
      default:
        return "bg-muted text-muted-foreground border-muted cursor-not-allowed";
    }
  };

  const skillContent = (
    <div 
      className={`
        relative w-20 h-20 rounded-full border-4 flex flex-col items-center justify-center
        transition-all duration-200 ${getStatusColors()}
        ${status !== "locked" ? "cursor-pointer" : ""}
        ${skill.isCheckpoint ? "ring-4 ring-yellow-400 ring-opacity-50" : ""}
      `}
      data-testid={`skill-node-${skill.id}`}
    >
      {status === "locked" ? (
        <Lock className="w-6 h-6" />
      ) : (
        <>
          <IconComponent className="w-6 h-6" />
          {status === "completed" && (
            <CheckCircle2 className="absolute -top-1 -right-1 w-6 h-6 bg-green-600 text-white rounded-full p-1" />
          )}
          {skill.isCheckpoint && (
            <Trophy className="absolute -bottom-1 -right-1 w-5 h-5 bg-yellow-500 text-white rounded-full p-0.5" />
          )}
        </>
      )}
    </div>
  );

  return (
    <div className="flex flex-col items-center space-y-2 relative">
      {status !== "locked" && skill.lessonId ? (
        <Link href={`/lesson/${skill.lessonId}`}>
          {skillContent}
        </Link>
      ) : (
        skillContent
      )}
      
      <div className="text-center space-y-1">
        <h3 className="text-sm font-medium text-foreground max-w-20 leading-tight">
          {skill.title}
        </h3>
        
        {status === "in-progress" && (
          <div className="w-16">
            <Progress value={completionPercentage} className="h-1" />
            <span className="text-xs text-muted-foreground">{Math.round(completionPercentage)}%</span>
          </div>
        )}
        
        {skill.isCheckpoint && (
          <Badge variant="secondary" className="text-xs px-1 py-0">
            Checkpoint
          </Badge>
        )}
      </div>
    </div>
  );
}

interface SkillTreeProps {
  category?: string;
}

export default function SkillTree({ category }: SkillTreeProps) {
  const { data: user } = useCurrentUser();

  // Get skills (optionally filtered by category)
  const { data: skills, isLoading: skillsLoading } = useQuery<Skill[]>({
    queryKey: category ? [`/api/skills?category=${category}`] : ['/api/skills'],
  });

  // Get user progress for all lessons
  const { data: userProgress, isLoading: progressLoading } = useQuery<UserProgress[]>({
    queryKey: [`/api/users/${user?.id}/progress`],
    enabled: !!user?.id
  });

  const isLoading = skillsLoading || progressLoading;

  // Calculate which skills are unlocked and their completion
  const getSkillData = () => {
    if (!skills || !user) return [];

    return skills.map(skill => {
      // Check if skill is unlocked (no prerequisite or prerequisite is completed)
      let isUnlocked = true;
      if (skill.prerequisiteId) {
        const prerequisiteProgress = userProgress?.find(p => p.lessonId === skill.prerequisiteId);
        isUnlocked = prerequisiteProgress?.completed || false;
      }

      // Calculate completion percentage
      let completionPercentage = 0;
      if (skill.lessonId) {
        const progress = userProgress?.find(p => p.lessonId === skill.lessonId);
        if (progress) {
          completionPercentage = progress.completed ? 100 : (progress.score || 0);
        }
      }

      return {
        ...skill,
        isUnlocked,
        completionPercentage
      };
    });
  };

  const skillData = getSkillData();

  // Group skills by their order/level for tree layout
  const groupSkillsByLevel = () => {
    const levels: Array<typeof skillData> = [];
    const skillsPerLevel = 3; // Max skills per level

    skillData.forEach((skill, index) => {
      const levelIndex = Math.floor(index / skillsPerLevel);
      if (!levels[levelIndex]) {
        levels[levelIndex] = [];
      }
      levels[levelIndex].push(skill);
    });

    return levels;
  };

  if (isLoading) {
    return (
      <div className="space-y-8" data-testid="skill-tree-loading">
        {Array.from({ length: 3 }).map((_, levelIndex) => (
          <div key={levelIndex} className="flex justify-center">
            <div className="flex space-x-8">
              {Array.from({ length: 3 }).map((_, skillIndex) => (
                <div key={skillIndex} className="flex flex-col items-center space-y-2">
                  <Skeleton className="w-20 h-20 rounded-full" />
                  <Skeleton className="h-4 w-16" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!skills || skills.length === 0) {
    return (
      <div className="text-center py-12" data-testid="skill-tree-empty">
        <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-medium text-foreground mb-2">No Skills Available</h3>
        <p className="text-muted-foreground">
          {category ? `No skills found for category "${category}".` : "No skills have been created yet."}
        </p>
      </div>
    );
  }

  const levels = groupSkillsByLevel();

  return (
    <div className="space-y-8 py-8" data-testid="skill-tree">
      {levels.map((levelSkills, levelIndex) => (
        <div key={levelIndex} className="relative flex justify-center">
          {/* Connection lines between levels */}
          {levelIndex > 0 && (
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 w-px h-8 bg-border" />
          )}
          
          <div className="flex space-x-8 items-center justify-center flex-wrap gap-4">
            {levelSkills.map((skill, skillIndex) => (
              <div key={skill.id} className="relative">
                {/* Connection lines between skills in same level */}
                {skillIndex > 0 && levelSkills.length > 1 && (
                  <div className="absolute top-10 -left-4 w-8 h-px bg-border" />
                )}
                
                <SkillNode
                  skill={skill}
                  userProgress={userProgress}
                  isUnlocked={skill.isUnlocked}
                  completionPercentage={skill.completionPercentage}
                />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}