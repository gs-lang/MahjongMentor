import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { Link } from "wouter";
import { type Lesson } from "@shared/schema";

export default function LessonPage() {
  const { id } = useParams();
  
  const { data: lesson, isLoading, error } = useQuery<Lesson>({
    queryKey: ["/api/lessons", id],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading lesson...</p>
        </div>
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">Lesson Not Found</h1>
            <p className="text-muted-foreground mb-6">The lesson you're looking for doesn't exist.</p>
            <Link href="/">
              <Button>Return to Home</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Lesson Header */}
      <div className="mb-8">
        <Link href="/" className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Lessons
        </Link>
        
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-lesson-title">
              {lesson.title}
            </h1>
            <p className="text-muted-foreground" data-testid="text-lesson-description">
              {lesson.description}
            </p>
          </div>
          {lesson.estimatedTime && (
            <div className="flex items-center text-sm text-muted-foreground">
              <Clock className="w-4 h-4 mr-1" />
              <span>{lesson.estimatedTime} min</span>
            </div>
          )}
        </div>
      </div>

      {/* Lesson Content */}
      <Card className="mb-8">
        <CardContent className="p-8">
          <div className="prose max-w-none">
            <h2 className="text-xl font-semibold text-foreground mb-4">
              Introduction to Mahjong Tiles
            </h2>
            <p className="text-muted-foreground mb-6">
              Mahjong is played with 144 tiles divided into different suits and honors. 
              Understanding these tiles is the foundation of learning mahjong.
            </p>
            
            <h3 className="text-lg font-medium text-foreground mb-3">The Three Suits</h3>
            <ul className="space-y-2 text-muted-foreground mb-6">
              <li><strong>Characters (Wan):</strong> Represented by Chinese numerals</li>
              <li><strong>Bamboos (Suo):</strong> Represented by bamboo sticks</li>
              <li><strong>Circles (Tong):</strong> Represented by circular patterns</li>
            </ul>
            
            <h3 className="text-lg font-medium text-foreground mb-3">Honor Tiles</h3>
            <ul className="space-y-2 text-muted-foreground mb-6">
              <li><strong>Wind Tiles:</strong> East, South, West, North</li>
              <li><strong>Dragon Tiles:</strong> Red, Green, White</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between items-center">
        <Button variant="secondary" disabled>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Previous Lesson
        </Button>
        
        <Link href="/quiz/tile-recognition">
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
            Next: Practice Quiz
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </div>
    </main>
  );
}
