import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lightbulb } from "lucide-react";
import MahjongTileComponent from "./mahjong-tile";
import { type MahjongTile } from "@shared/schema";

interface GameplaySimulatorProps {
  onDiscardTile: (tileId: string) => void;
  onDeclareWin: () => void;
  onGetHint: () => void;
}

export default function GameplaySimulator({
  onDiscardTile,
  onDeclareWin,
  onGetHint
}: GameplaySimulatorProps) {
  const [selectedTile, setSelectedTile] = useState<string | null>(null);
  
  // Sample game data
  const playerHand = [
    { id: "hand-1", symbol: "一", name: "One of Characters" },
    { id: "hand-2", symbol: "二", name: "Two of Characters" },
    { id: "hand-3", symbol: "三", name: "Three of Characters" },
    { id: "hand-4", symbol: "🀇", name: "One of Circles" },
    { id: "hand-5", symbol: "🀇", name: "One of Circles" },
    { id: "hand-6", symbol: "🀈", name: "Two of Circles" },
    { id: "hand-7", symbol: "🀉", name: "Three of Circles" },
    { id: "hand-8", symbol: "🀐", name: "One of Bamboos" },
    { id: "hand-9", symbol: "🀑", name: "Two of Bamboos" },
    { id: "hand-10", symbol: "🀒", name: "Three of Bamboos" },
    { id: "hand-11", symbol: "🀅", name: "Green Dragon" },
    { id: "hand-12", symbol: "🀆", name: "White Dragon" },
    { id: "hand-13", symbol: "🀄", name: "Red Dragon" }
  ];

  const drawnTile = { id: "drawn-1", symbol: "八", name: "Eight of Characters" };

  const handleTileClick = (tileId: string) => {
    setSelectedTile(tileId);
  };

  const handleDiscard = () => {
    if (selectedTile) {
      onDiscardTile(selectedTile);
      setSelectedTile(null);
    }
  };

  return (
    <section className="mb-8">
      <h3 className="text-xl font-semibold text-foreground mb-6" data-testid="text-simulator-title">
        Gameplay Simulator
      </h3>
      
      <Card>
        <CardContent className="p-6">
          {/* Game Status */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <h4 className="text-lg font-medium text-foreground">Practice Round</h4>
              <Badge className="bg-accent/20 text-accent" data-testid="badge-turn">
                Your Turn
              </Badge>
            </div>
            <div className="text-sm text-muted-foreground" data-testid="text-game-info">
              Wind: <span className="font-medium text-foreground">East</span> | 
              Round: <span className="font-medium text-foreground">1</span>
            </div>
          </div>

          {/* Game Table View */}
          <div className="bg-muted/30 rounded-lg p-6 mb-6">
            {/* Center Area */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center space-x-2 bg-card px-4 py-2 rounded-lg border border-border">
                <span className="text-sm text-muted-foreground">Discarded:</span>
                <MahjongTileComponent symbol="五" size="small" />
              </div>
            </div>

            {/* Other Players */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="text-center">
                <div className="text-sm text-muted-foreground mb-2">North (AI)</div>
                <div className="flex justify-center space-x-1">
                  {Array(5).fill(0).map((_, i) => (
                    <div key={i} className="w-3 h-6 bg-muted rounded-sm" />
                  ))}
                </div>
              </div>
              <div></div>
              <div className="text-center">
                <div className="text-sm text-muted-foreground mb-2">South (AI)</div>
                <div className="flex justify-center space-x-1">
                  {Array(5).fill(0).map((_, i) => (
                    <div key={i} className="w-3 h-6 bg-muted rounded-sm" />
                  ))}
                </div>
              </div>
            </div>

            {/* Your Hand */}
            <div className="text-center">
              <div className="text-sm text-muted-foreground mb-3">Your Hand (East)</div>
              <div className="flex justify-center space-x-2 mb-4 flex-wrap">
                {playerHand.map((tile, index) => (
                  <MahjongTileComponent
                    key={tile.id}
                    symbol={tile.symbol}
                    size="small"
                    selected={selectedTile === tile.id}
                    onClick={() => handleTileClick(tile.id)}
                    className="hover:bg-accent/20"
                    data-testid={`hand-tile-${index}`}
                  />
                ))}
              </div>
              
              {/* Drawn Tile */}
              <div className="inline-block border-2 border-accent rounded-lg p-2">
                <div className="text-xs text-accent font-medium mb-1">Drawn Tile</div>
                <MahjongTileComponent
                  symbol={drawnTile.symbol}
                  size="small"
                  selected={selectedTile === drawnTile.id}
                  onClick={() => handleTileClick(drawnTile.id)}
                  className="bg-accent/10"
                  data-testid="drawn-tile"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center space-x-4">
            <Button 
              variant="destructive"
              onClick={handleDiscard}
              disabled={!selectedTile}
              data-testid="button-discard"
            >
              Discard Selected
            </Button>
            <Button 
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={onDeclareWin}
              data-testid="button-mahjong"
            >
              Declare Mahjong
            </Button>
            <Button 
              variant="secondary"
              onClick={onGetHint}
              data-testid="button-hint"
            >
              <Lightbulb className="w-4 h-4 mr-2" />
              Get Hint
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
