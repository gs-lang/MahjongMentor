import { Link, useLocation } from "wouter";
import { User, Star } from "lucide-react";

export default function Header() {
  const [location] = useLocation();

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <Link href="/" data-testid="link-home">
              <div className="bg-primary text-primary-foreground w-10 h-10 rounded-lg flex items-center justify-center font-bold text-lg">
                麻
              </div>
            </Link>
            <h1 className="text-xl font-bold text-foreground">Mahjong Academy</h1>
          </div>
          
          <nav className="hidden md:flex items-center space-x-6">
            <Link 
              href="/" 
              className={`transition-colors ${location === '/' ? 'text-primary' : 'text-foreground hover:text-primary'}`}
              data-testid="link-learn"
            >
              Learn
            </Link>
            <Link 
              href="/quiz/tile-recognition" 
              className={`transition-colors ${location.startsWith('/quiz') ? 'text-primary' : 'text-foreground hover:text-primary'}`}
              data-testid="link-practice"
            >
              Practice
            </Link>
            <Link 
              href="/simulator" 
              className={`transition-colors ${location === '/simulator' ? 'text-primary' : 'text-foreground hover:text-primary'}`}
              data-testid="link-play"
            >
              Play
            </Link>
            <Link 
              href="/progress" 
              className={`transition-colors ${location === '/progress' ? 'text-primary' : 'text-foreground hover:text-primary'}`}
              data-testid="link-progress"
            >
              Progress
            </Link>
          </nav>
          
          <div className="flex items-center space-x-4">
            <div className="bg-accent text-accent-foreground px-3 py-1 rounded-full text-sm font-medium" data-testid="text-xp">
              <Star className="w-4 h-4 mr-1 inline" />
              <span>1,250 XP</span>
            </div>
            <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center" data-testid="button-profile">
              <User className="w-4 h-4 text-secondary-foreground" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
