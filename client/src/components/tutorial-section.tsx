import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import MahjongTileComponent from "./mahjong-tile";
import { useDragDrop } from "@/hooks/use-drag-drop";
import { cn } from "@/lib/utils";

interface TutorialStep {
  id: string;
  title: string;
  content: string;
  completed?: boolean;
  current?: boolean;
}

interface TutorialSectionProps {
  currentStep: number;
  totalSteps: number;
  stepTitle: string;
  stepContent: string;
  onPrevious: () => void;
  onNext: () => void;
  onCheckAnswer?: () => void;
}

export default function TutorialSection({
  currentStep,
  totalSteps,
  stepTitle,
  stepContent,
  onPrevious,
  onNext,
  onCheckAnswer
}: TutorialSectionProps) {
  const {
    draggedItem,
    dropZone,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDrop
  } = useDragDrop();

  const steps = Array.from({ length: totalSteps }, (_, i) => ({
    number: i + 1,
    completed: i < currentStep - 1,
    current: i === currentStep - 1
  }));

  return (
    <section className="mb-8">
      <h3 className="text-xl font-semibold text-foreground mb-6" data-testid="text-tutorial-title">
        Tutorial: Basic Winning Conditions
      </h3>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tutorial Steps */}
        <Card>
          <CardContent className="p-6">
            <h4 className="text-lg font-medium text-foreground mb-4" data-testid="text-step-title">
              {stepTitle}
            </h4>
            
            {/* Step Indicator */}
            <div className="flex items-center space-x-2 mb-6">
              {steps.map((step) => (
                <div
                  key={step.number}
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
                    step.completed && "bg-secondary text-secondary-foreground",
                    step.current && "bg-primary text-primary-foreground",
                    !step.completed && !step.current && "bg-muted text-muted-foreground"
                  )}
                  data-testid={`step-indicator-${step.number}`}
                >
                  {step.completed ? <Check className="w-4 h-4" /> : step.number}
                </div>
              ))}
            </div>

            <p className="text-muted-foreground mb-6" data-testid="text-step-content">
              {stepContent}
            </p>

            {/* Example Hand Display */}
            <div className="bg-muted/30 rounded-lg p-4 mb-6">
              <p className="text-sm text-muted-foreground mb-3">Example of a Pung:</p>
              <div className="flex space-x-2">
                <MahjongTileComponent symbol="🀇" size="small" />
                <MahjongTileComponent symbol="🀇" size="small" />
                <MahjongTileComponent symbol="🀇" size="small" />
              </div>
            </div>

            <div className="flex space-x-3">
              <Button 
                variant="secondary" 
                onClick={onPrevious}
                disabled={currentStep === 1}
                data-testid="button-previous"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>
              <Button 
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90" 
                onClick={onNext}
                disabled={currentStep === totalSteps}
                data-testid="button-next"
              >
                Next Step
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Practice Area */}
        <Card>
          <CardContent className="p-6">
            <h4 className="text-lg font-medium text-foreground mb-4" data-testid="text-practice-title">
              Practice: Form a Pung
            </h4>
            <p className="text-muted-foreground mb-6">
              Drag tiles to form a valid Pung. You need three identical tiles.
            </p>

            {/* Drop Zone */}
            <div 
              className="border-2 border-dashed border-border rounded-lg p-4 mb-6 min-h-24 flex items-center justify-center"
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              data-testid="drop-zone"
            >
              <div className="flex space-x-2">
                {[1, 2, 3].map((slot) => (
                  <div
                    key={slot}
                    className="w-12 h-16 border-2 border-dashed border-muted rounded flex items-center justify-center text-muted-foreground"
                    data-testid={`drop-slot-${slot}`}
                  >
                    <span className="text-2xl">+</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Available Tiles */}
            <div className="grid grid-cols-4 gap-2 mb-6">
              {[
                { symbol: "二", id: "char-2" },
                { symbol: "🀇", id: "circle-1-1" },
                { symbol: "🀇", id: "circle-1-2" },
                { symbol: "三", id: "char-3" },
                { symbol: "🀇", id: "circle-1-3" },
                { symbol: "🀅", id: "dragon-green" }
              ].map((tile, index) => (
                <MahjongTileComponent
                  key={tile.id}
                  symbol={tile.symbol}
                  size="small"
                  draggable
                  onDragStart={() => handleDragStart(tile.id)}
                  onDragEnd={handleDragEnd}
                  className="cursor-move"
                  data-testid={`draggable-tile-${index}`}
                />
              ))}
            </div>

            <Button 
              className="w-full bg-secondary text-secondary-foreground hover:bg-secondary/90" 
              onClick={onCheckAnswer}
              data-testid="button-check-answer"
            >
              Check Answer
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
