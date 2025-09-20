import { useState } from "react";

export function useDragDrop() {
  const [draggedItem, setDraggedItem] = useState<string | null>(null);
  const [dropZone, setDropZone] = useState<string[]>([]);

  const handleDragStart = (itemId: string) => {
    setDraggedItem(itemId);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (draggedItem) {
      setDropZone(prev => [...prev, draggedItem]);
      setDraggedItem(null);
    }
  };

  const clearDropZone = () => {
    setDropZone([]);
  };

  return {
    draggedItem,
    dropZone,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDrop,
    clearDropZone
  };
}
