import { cn } from "@/lib/utils";
import { type MahjongTile } from "@shared/schema";

interface MahjongTileProps {
  tile?: MahjongTile;
  symbol?: string;
  size?: "small" | "medium" | "large";
  selected?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragEnd?: (e: React.DragEvent) => void;
  className?: string;
  "data-testid"?: string;
}

export default function MahjongTileComponent({
  tile,
  symbol,
  size = "medium",
  selected = false,
  disabled = false,
  onClick,
  draggable = false,
  onDragStart,
  onDragEnd,
  className,
  "data-testid": testId,
}: MahjongTileProps) {
  const displaySymbol = tile?.symbol || symbol || "？";
  
  const sizeClasses = {
    small: "w-10 h-14",
    medium: "w-16 h-20",
    large: "w-20 h-24"
  };

  const symbolSizeClasses = {
    small: "tile-symbol small",
    medium: "tile-symbol",
    large: "tile-symbol large"
  };

  return (
    <button
      className={cn(
        "mahjong-tile rounded-lg flex items-center justify-center transition-all duration-200",
        sizeClasses[size],
        selected && "selected",
        disabled && "opacity-50 cursor-not-allowed",
        !disabled && "hover:scale-105",
        className
      )}
      onClick={onClick}
      disabled={disabled}
      draggable={draggable}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      data-testid={testId}
      title={tile?.name || "Mahjong Tile"}
    >
      <span className={symbolSizeClasses[size]}>
        {displaySymbol}
      </span>
    </button>
  );
}
