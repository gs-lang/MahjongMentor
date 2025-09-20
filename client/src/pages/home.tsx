import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import LessonCard from "@/components/lesson-card";
import QuizInterface from "@/components/quiz-interface";
import TutorialSection from "@/components/tutorial-section";
import GameplaySimulator from "@/components/gameplay-simulator";
import ProgressStats from "@/components/progress-stats";
import { type Lesson, type User } from "@shared/schema";
import { useState } from "react";
import { useCurrentUser } from "@/hooks/use-current-user";

export default function Home() {
  const [currentTutorialStep, setCurrentTutorialStep] = useState(3);
  
  // Fetch lessons and current user
  const { data: lessons, isLoading: lessonsLoading } = useQuery<Lesson[]>({
    queryKey: ["/api/lessons"],
  });

  const { data: currentUser, isLoading: userLoading } = useCurrentUser();

  // Mock quiz question
  const mockQuizQuestion = {
    id: "q1",
    question: "Which tile is the 'Red Dragon'?",
    type: "tile-recognition" as const,
    correctAnswer: "dragon-red",
    explanation: "The Red Dragon (🀄) is one of the three dragon tiles in mahjong.",
    tiles: [
      { id: "char-1", type: "character" as const, suit: "wan" as const, value: 1, symbol: "一", name: "One of Characters" },
      { id: "dragon-red", type: "dragon" as const, suit: "sanyuan" as const, value: "red", symbol: "🀄", name: "Red Dragon" },
      { id: "dragon-green", type: "dragon" as const, suit: "sanyuan" as const, value: "green", symbol: "🀅", name: "Green Dragon" },
      { id: "dragon-white", type: "dragon" as const, suit: "sanyuan" as const, value: "white", symbol: "🀆", name: "White Dragon" },
      { id: "circle-1", type: "circle" as const, suit: "tong" as const, value: 1, symbol: "🀇", name: "One of Circles" },
      { id: "bamboo-1", type: "bamboo" as const, suit: "suo" as const, value: 1, symbol: "🀐", name: "One of Bamboos" }
    ],
    difficulty: "easy" as const
  };

  if (lessonsLoading || userLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading lessons...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Banner */}
      <section className="traditional-pattern bg-gradient-to-r from-primary/10 to-secondary/10 rounded-xl p-6 mb-8">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center">
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-welcome">
              Welcome back, {currentUser?.username || 'Student'}!
            </h2>
            <p className="text-muted-foreground">Continue your mahjong journey. You're on a {currentUser?.streak || 0}-day streak!</p>
          </div>
          <div className="mt-4 lg:mt-0 flex items-center space-x-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary" data-testid="text-streak">{currentUser?.streak || 0}</div>
              <div className="text-sm text-muted-foreground">Day Streak</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-secondary" data-testid="text-completed-lessons">{currentUser?.completedLessons || 0}</div>
              <div className="text-sm text-muted-foreground">Lessons</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-accent" data-testid="text-accuracy">{currentUser?.accuracy || 0}%</div>
              <div className="text-sm text-muted-foreground">Accuracy</div>
            </div>
          </div>
        </div>
      </section>

      {/* Learning Path */}
      <section className="mb-8">
        <h3 className="text-xl font-semibold text-foreground mb-6">Learning Path</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {lessons?.map((lesson, index) => (
            <LessonCard
              key={lesson.id}
              lesson={lesson}
              isCompleted={index === 0}
              isCurrent={index === 1}
              isLocked={index === 2}
              progress={index === 1 ? 3 : index === 0 ? 5 : 0}
            />
          ))}
        </div>
      </section>

      {/* Interactive Tile Recognition */}
      <section className="mb-8">
        <QuizInterface
          question={mockQuizQuestion}
          questionNumber={7}
          totalQuestions={15}
          timeRemaining={165}
          score={850}
          onAnswer={(answer) => console.log("Answer:", answer)}
          onSkip={() => console.log("Skip")}
          onPause={() => console.log("Pause")}
          onHint={() => console.log("Hint")}
        />
      </section>

      {/* Tutorial Section */}
      <TutorialSection
        currentStep={currentTutorialStep}
        totalSteps={5}
        stepTitle="Step 3: Understanding Pungs"
        stepContent="A Pung is three identical tiles. This is one of the basic sets you need to form a winning hand."
        onPrevious={() => setCurrentTutorialStep(Math.max(1, currentTutorialStep - 1))}
        onNext={() => setCurrentTutorialStep(Math.min(5, currentTutorialStep + 1))}
        onCheckAnswer={() => console.log("Check answer")}
      />

      {/* Gameplay Simulator */}
      <GameplaySimulator
        onDiscardTile={(tileId) => console.log("Discard:", tileId)}
        onDeclareWin={() => console.log("Declare win")}
        onGetHint={() => console.log("Get hint")}
      />

      {/* Progress Stats */}
      {currentUser && (
        <ProgressStats
          user={currentUser}
          userAchievements={[]}
          achievements={[]}
        />
      )}
    </main>
  );
}
