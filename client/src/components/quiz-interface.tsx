import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Lightbulb, SkipForward, Pause } from "lucide-react";
import MahjongTileComponent from "./mahjong-tile";
import { type QuizQuestion, type MahjongTile } from "@shared/schema";

interface QuizInterfaceProps {
  question: QuizQuestion;
  questionNumber: number;
  totalQuestions: number;
  timeRemaining: number;
  score: number;
  onAnswer: (answer: string) => void;
  onSkip: () => void;
  onPause: () => void;
  onHint: () => void;
}

export default function QuizInterface({
  question,
  questionNumber,
  totalQuestions,
  timeRemaining,
  score,
  onAnswer,
  onSkip,
  onPause,
  onHint
}: QuizInterfaceProps) {
  const [selectedTile, setSelectedTile] = useState<string | null>(null);
  
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progressPercentage = (questionNumber / totalQuestions) * 100;

  const handleTileClick = (tileId: string) => {
    setSelectedTile(tileId);
    onAnswer(tileId);
  };

  return (
    <Card className="border border-border">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-foreground" data-testid="text-quiz-title">
            Interactive Tile Recognition
          </h3>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-muted-foreground">
              Score: <span className="font-semibold text-foreground" data-testid="text-quiz-score">{score}</span>
            </div>
            <div className="text-sm text-muted-foreground">
              Time: <span className="font-semibold text-foreground" data-testid="text-quiz-time">{formatTime(timeRemaining)}</span>
            </div>
          </div>
        </div>

        {/* Quiz Question */}
        <div className="text-center mb-8">
          <h4 className="text-lg font-medium text-foreground mb-2" data-testid="text-quiz-question">
            {question.question}
          </h4>
          <p className="text-muted-foreground">Click on the correct tile below</p>
        </div>

        {/* Tile Grid */}
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4 mb-6 justify-items-center">
          {question.tiles?.map((tile, index) => (
            <MahjongTileComponent
              key={tile.id}
              tile={tile}
              selected={selectedTile === tile.id}
              onClick={() => handleTileClick(tile.id)}
              data-testid={`tile-option-${index}`}
            />
          ))}
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex justify-between text-sm text-muted-foreground mb-2">
            <span data-testid="text-question-progress">
              Question {questionNumber} of {totalQuestions}
            </span>
            <span data-testid="text-completion-percentage">
              {Math.round(progressPercentage)}% Complete
            </span>
          </div>
          <Progress value={progressPercentage} className="w-full" />
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center">
          <Button 
            variant="ghost" 
            onClick={onSkip}
            data-testid="button-skip"
          >
            <SkipForward className="w-4 h-4 mr-2" />
            Skip Question
          </Button>
          <div className="flex space-x-3">
            <Button 
              variant="secondary" 
              onClick={onPause}
              data-testid="button-pause"
            >
              <Pause className="w-4 h-4 mr-2" />
              Pause
            </Button>
            <Button 
              className="bg-accent text-accent-foreground hover:bg-accent/90" 
              onClick={onHint}
              data-testid="button-hint"
            >
              <Lightbulb className="w-4 h-4 mr-2" />
              Hint
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
