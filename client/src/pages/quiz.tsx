import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import QuizInterface from "@/components/quiz-interface";
import { type QuizQuestion } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useCurrentUser } from "@/hooks/use-current-user";

export default function QuizPage() {
  const { id } = useParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: currentUser } = useCurrentUser();
  
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(300); // 5 minutes
  const [answers, setAnswers] = useState<string[]>([]);
  const [quizCompleted, setQuizCompleted] = useState(false);

  // Fetch quiz questions
  const { data: questions, isLoading } = useQuery<QuizQuestion[]>({
    queryKey: ["/api/quiz-questions", id],
  });

  // Submit quiz attempt
  const submitQuizMutation = useMutation({
    mutationFn: async (attemptData: any) => {
      if (!currentUser?.id) throw new Error("User not found");
      return apiRequest("POST", `/api/users/${currentUser.id}/quiz-attempts`, attemptData);
    },
    onSuccess: () => {
      toast({
        title: "Quiz Completed!",
        description: `You scored ${score} out of ${questions?.length || 0} questions.`,
      });
      if (currentUser?.id) {
        queryClient.invalidateQueries({ queryKey: ["/api/users", currentUser.id, "quiz-attempts"] });
      }
    },
  });

  // Timer effect
  useEffect(() => {
    if (timeRemaining > 0 && !quizCompleted) {
      const timer = setTimeout(() => setTimeRemaining(timeRemaining - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeRemaining === 0) {
      handleQuizComplete();
    }
  }, [timeRemaining, quizCompleted]);

  const handleAnswer = (answer: string) => {
    if (!questions || currentQuestion >= questions.length) return;
    
    const question = questions[currentQuestion];
    const newAnswers = [...answers, answer];
    setAnswers(newAnswers);
    
    if (answer === question.correctAnswer) {
      setScore(score + 1);
    }
    
    if (questions && currentQuestion + 1 < questions.length) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      handleQuizComplete();
    }
  };

  const handleSkip = () => {
    const newAnswers = [...answers, ""];
    setAnswers(newAnswers);
    
    if (questions && currentQuestion + 1 < questions.length) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      handleQuizComplete();
    }
  };

  const handleQuizComplete = () => {
    setQuizCompleted(true);
    
    if (questions) {
      submitQuizMutation.mutate({
        quizId: "quiz-1", // Mock quiz ID
        score,
        totalQuestions: questions.length,
        timeSpent: 300 - timeRemaining,
        answers: answers,
      });
    }
  };

  const handlePause = () => {
    toast({
      title: "Quiz Paused",
      description: "You can resume anytime by refreshing the page.",
    });
  };

  const handleHint = () => {
    if (!questions || currentQuestion >= questions.length) return;
    
    const question = questions[currentQuestion];
    toast({
      title: "Hint",
      description: question.explanation,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (!questions || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">Quiz Not Found</h1>
            <p className="text-muted-foreground mb-6">No questions available for this quiz.</p>
            <Link href="/">
              <Button>Return to Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (quizCompleted) {
    const percentage = Math.round((score / questions.length) * 100);
    
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="text-center">
          <CardContent className="pt-6">
            <h1 className="text-3xl font-bold text-foreground mb-4" data-testid="text-quiz-complete">
              Quiz Complete!
            </h1>
            <div className="text-6xl font-bold text-primary mb-4" data-testid="text-final-score">
              {percentage}%
            </div>
            <p className="text-xl text-muted-foreground mb-6">
              You scored {score} out of {questions.length} questions correctly
            </p>
            
            <div className="flex justify-center space-x-4">
              <Link href="/">
                <Button variant="secondary">Return Home</Button>
              </Link>
              <Button 
                onClick={() => window.location.reload()}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Retake Quiz
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    );
  }

  const currentQuestionData = questions[currentQuestion];

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Quiz Header */}
      <div className="mb-8">
        <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>
        
        <h1 className="text-3xl font-bold text-foreground mb-2">
          Tile Recognition Quiz
        </h1>
        <p className="text-muted-foreground">
          Test your ability to identify different mahjong tiles
        </p>
      </div>

      {/* Quiz Interface */}
      <QuizInterface
        question={currentQuestionData}
        questionNumber={currentQuestion + 1}
        totalQuestions={questions.length}
        timeRemaining={timeRemaining}
        score={score}
        onAnswer={handleAnswer}
        onSkip={handleSkip}
        onPause={handlePause}
        onHint={handleHint}
      />
    </main>
  );
}
