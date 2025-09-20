import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { DatabaseLessonStep } from "@shared/schema";
import { useCurrentUser } from "@/hooks/use-current-user";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle2, 
  XCircle, 
  Heart,
  Star,
  Lightbulb,
  BookOpen,
  Brain,
  Target
} from "lucide-react";

interface StepContent {
  type: 'reading' | 'quiz' | 'interactive';
  title?: string;
  text?: string;
  question?: string;
  options?: string[];
  correctAnswer?: string | number;
  explanation?: string;
  tiles?: Array<{ id: string; symbol: string; name: string }>;
}

interface StepRunnerProps {
  lessonId: string;
  onComplete?: () => void;
  onExit?: () => void;
}

export default function StepRunner({ lessonId, onComplete, onExit }: StepRunnerProps) {
  const { data: user, isLoading: userLoading } = useCurrentUser();
  const { toast } = useToast();
  
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState<string | number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [earnedXP, setEarnedXP] = useState(0);

  // Get lesson steps
  const { data: steps, isLoading: stepsLoading } = useQuery<DatabaseLessonStep[]>({
    queryKey: [`/api/lessons/${lessonId}/steps`],
    enabled: !!lessonId
  });

  // Award XP mutation
  const awardXpMutation = useMutation({
    mutationFn: async (xpAmount: number) => {
      if (!user?.id) throw new Error('User not loaded');
      const response = await apiRequest('POST', `/api/users/${user.id}/xp-events`, {
        amount: xpAmount,
        source: 'lesson_step',
        meta: { lessonId, stepIndex: currentStepIndex }
      });
      return response.json();
    },
    onSuccess: () => {
      // Invalidate user data to refresh XP display
      queryClient.invalidateQueries({ queryKey: ['/api/current-user'] });
    }
  });

  // Update user progress mutation
  const updateProgressMutation = useMutation({
    mutationFn: async (data: { isLessonComplete: boolean; currentStep?: number }) => {
      if (!user?.id) throw new Error('User not loaded');
      const score = data.isLessonComplete 
        ? 100 
        : Math.round(((data.currentStep || currentStepIndex) / (steps?.length || 1)) * 100);
      
      const response = await apiRequest('POST', `/api/users/${user.id}/progress`, {
        lessonId,
        completed: data.isLessonComplete,
        score
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users', user!.id, 'progress'] });
    }
  });

  const currentStep = steps?.[currentStepIndex];
  const totalSteps = steps?.length || 0;
  const progressPercentage = totalSteps > 0 ? ((currentStepIndex + 1) / totalSteps) * 100 : 0;

  // Parse step content
  const getStepContent = (): StepContent => {
    if (!currentStep) return { type: 'reading' };
    
    try {
      return typeof currentStep.payload === 'string' 
        ? JSON.parse(currentStep.payload) 
        : currentStep.payload as StepContent;
    } catch {
      return { 
        type: 'reading', 
        title: 'Step',
        text: 'Content could not be loaded.' 
      };
    }
  };

  const stepContent = getStepContent();
  
  // Check if step has a correct answer (handles correctAnswer = 0)
  const hasCorrectAnswer = stepContent.correctAnswer !== undefined && stepContent.correctAnswer !== null;

  const handleAnswer = (answer: string | number) => {
    setUserAnswer(answer);
  };

  const checkAnswer = () => {
    if (!hasCorrectAnswer || !user?.id) return;
    
    // Normalize types for comparison
    const correct = String(userAnswer) === String(stepContent.correctAnswer);
    setIsCorrect(correct);
    setShowResult(true);

    if (correct) {
      const xpReward = 10; // Base XP per correct step
      setEarnedXP(xpReward);
      awardXpMutation.mutate(xpReward);
      
      toast({
        title: "Correct! 🎉",
        description: `+${xpReward} XP`,
      });
    } else {
      toast({
        title: "Not quite right",
        description: "Try again or continue to see the explanation.",
        variant: "destructive"
      });
    }
  };

  const nextStep = () => {
    if (!user?.id) return;
    
    if (currentStepIndex < totalSteps - 1) {
      // Update progress for current step
      updateProgressMutation.mutate({ 
        isLessonComplete: false, 
        currentStep: currentStepIndex + 1 
      });
      
      setCurrentStepIndex(currentStepIndex + 1);
      resetStepState();
    } else {
      // Lesson complete
      const completionXP = 20; // Bonus XP for lesson completion
      setEarnedXP(prev => prev + completionXP);
      awardXpMutation.mutate(completionXP);
      updateProgressMutation.mutate({ isLessonComplete: true });
      
      toast({
        title: "Lesson Complete! 🎊",
        description: `+${completionXP} XP bonus`,
      });
      
      onComplete?.();
    }
  };

  const previousStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
      resetStepState();
    }
  };

  const resetStepState = () => {
    setUserAnswer(null);
    setShowResult(false);
    setIsCorrect(false);
    setEarnedXP(0);
  };

  const getStepIcon = () => {
    switch (stepContent.type) {
      case 'quiz':
        return <Brain className="w-5 h-5" />;
      case 'interactive':
        return <Target className="w-5 h-5" />;
      case 'reading':
      default:
        return <BookOpen className="w-5 h-5" />;
    }
  };

  if (userLoading || stepsLoading) {
    return (
      <div className="max-w-2xl mx-auto p-6 space-y-6" data-testid="step-runner-loading">
        <div className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-40 w-full" />
          <div className="flex justify-between">
            <Skeleton className="h-10 w-20" />
            <Skeleton className="h-10 w-20" />
          </div>
        </div>
      </div>
    );
  }

  if (!steps || steps.length === 0) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center" data-testid="step-runner-empty">
        <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-medium text-foreground mb-2">No Steps Available</h3>
        <p className="text-muted-foreground mb-4">This lesson doesn't have any steps yet.</p>
        <Button onClick={onExit} variant="outline">
          Back to Lessons
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6" data-testid="step-runner">
      {/* Header with progress */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="sm" onClick={onExit} data-testid="button-exit">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Exit
            </Button>
            <Badge variant="secondary" className="flex items-center space-x-1">
              {getStepIcon()}
              <span>{stepContent.type}</span>
            </Badge>
          </div>
          
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <span>{currentStepIndex + 1} of {totalSteps}</span>
          </div>
        </div>
        
        <Progress value={progressPercentage} className="h-2" data-testid="progress-lesson" />
      </div>

      {/* Step content */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold flex items-center space-x-2">
            {getStepIcon()}
            <span>{stepContent.title || `Step ${currentStepIndex + 1}`}</span>
          </h2>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Reading content */}
          {stepContent.type === 'reading' && stepContent.text && (
            <div className="prose prose-sm max-w-none">
              <p className="text-foreground leading-relaxed">{stepContent.text}</p>
            </div>
          )}

          {/* Quiz content */}
          {stepContent.type === 'quiz' && stepContent.question && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">{stepContent.question}</h3>
              
              {stepContent.options && (
                <div className="space-y-2">
                  {stepContent.options.map((option, index) => (
                    <Button
                      key={index}
                      variant={userAnswer === index ? "default" : "outline"}
                      className="w-full justify-start text-left h-auto p-4"
                      onClick={() => handleAnswer(index)}
                      disabled={showResult}
                      data-testid={`option-${index}`}
                    >
                      {option}
                    </Button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Interactive content (tile recognition) */}
          {stepContent.type === 'interactive' && stepContent.tiles && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">{stepContent.question || "Select the correct tile"}</h3>
              
              <div className="grid grid-cols-3 gap-3">
                {stepContent.tiles.map((tile, index) => (
                  <Button
                    key={tile.id}
                    variant={userAnswer === tile.id ? "default" : "outline"}
                    className="h-20 text-2xl"
                    onClick={() => handleAnswer(tile.id)}
                    disabled={showResult}
                    data-testid={`tile-${index}`}
                  >
                    {tile.symbol}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Result feedback */}
          {showResult && hasCorrectAnswer && (
            <div className={`p-4 rounded-lg border ${isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              <div className="flex items-center space-x-2 mb-2">
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                ) : (
                  <XCircle className="w-5 h-5 text-red-600" />
                )}
                <span className={`font-medium ${isCorrect ? 'text-green-800' : 'text-red-800'}`}>
                  {isCorrect ? 'Correct!' : 'Incorrect'}
                </span>
                {isCorrect && earnedXP > 0 && (
                  <Badge className="bg-green-600">
                    <Star className="w-3 h-3 mr-1" />
                    +{earnedXP} XP
                  </Badge>
                )}
              </div>
              
              {stepContent.explanation && (
                <p className="text-sm text-muted-foreground">{stepContent.explanation}</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <Button
          variant="outline"
          onClick={previousStep}
          disabled={currentStepIndex === 0}
          data-testid="button-previous"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Previous
        </Button>

        <div className="flex space-x-2">
          {hasCorrectAnswer && !showResult && userAnswer !== null && (
            <Button 
              onClick={checkAnswer} 
              disabled={!user?.id}
              data-testid="button-check"
            >
              Check Answer
            </Button>
          )}
          
          <Button
            onClick={nextStep}
            disabled={!user?.id || Boolean(hasCorrectAnswer && !showResult && userAnswer === null)}
            data-testid="button-next"
          >
            {currentStepIndex === totalSteps - 1 ? 'Complete Lesson' : 'Continue'}
            <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}