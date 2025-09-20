import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import GameplaySimulator from "@/components/gameplay-simulator";
import { useToast } from "@/hooks/use-toast";

export default function SimulatorPage() {
  const { toast } = useToast();
  const [gameState, setGameState] = useState({
    round: 1,
    wind: "east" as const,
    currentPlayer: 0,
    score: 0
  });

  const handleDiscardTile = (tileId: string) => {
    toast({
      title: "Tile Discarded",
      description: `You discarded tile ${tileId}`,
    });
    // Game logic would go here
  };

  const handleDeclareWin = () => {
    toast({
      title: "Mahjong Declared!",
      description: "Checking your hand for a valid winning combination...",
    });
    // Win validation logic would go here
  };

  const handleGetHint = () => {
    toast({
      title: "Hint",
      description: "Consider discarding a tile that doesn't contribute to any potential sets.",
    });
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Simulator Header */}
      <div className="mb-8">
        <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Link>
        
        <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-simulator-title">
          Mahjong Simulator
        </h1>
        <p className="text-muted-foreground">
          Practice gameplay with AI opponents in a realistic mahjong environment
        </p>
      </div>

      {/* Game Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-primary" data-testid="text-round">
              {gameState.round}
            </div>
            <div className="text-sm text-muted-foreground">Round</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-secondary capitalize" data-testid="text-wind">
              {gameState.wind}
            </div>
            <div className="text-sm text-muted-foreground">Wind</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-accent" data-testid="text-score">
              {gameState.score}
            </div>
            <div className="text-sm text-muted-foreground">Score</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-foreground">
              Practice
            </div>
            <div className="text-sm text-muted-foreground">Mode</div>
          </CardContent>
        </Card>
      </div>

      {/* Gameplay Simulator */}
      <GameplaySimulator
        onDiscardTile={handleDiscardTile}
        onDeclareWin={handleDeclareWin}
        onGetHint={handleGetHint}
      />

      {/* Tutorial Tips */}
      <Card className="mt-8">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Simulator Tips</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
            <div>
              <h4 className="font-medium text-foreground mb-2">Gameplay Controls:</h4>
              <ul className="space-y-1">
                <li>• Click tiles in your hand to select them</li>
                <li>• Click "Discard Selected" to play a tile</li>
                <li>• Use "Declare Mahjong" when you have a winning hand</li>
                <li>• Get hints when you're unsure of your next move</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-foreground mb-2">Learning Focus:</h4>
              <ul className="space-y-1">
                <li>• Practice identifying winning patterns</li>
                <li>• Learn optimal discard strategies</li>
                <li>• Understand tile efficiency and hand development</li>
                <li>• Experience realistic game flow and timing</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
