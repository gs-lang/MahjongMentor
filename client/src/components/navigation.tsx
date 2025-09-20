import { Link, useLocation } from "wouter";
import { Home, BookOpen, Play, Trophy, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Navigation() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: Home, label: "Home" },
    { href: "/lessons", icon: BookOpen, label: "Lessons" },
    { href: "/simulator", icon: Play, label: "Simulator" },
    { href: "/progress", icon: Trophy, label: "Progress" },
    { href: "/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <nav className="bg-card border-r border-border w-64 h-screen fixed left-0 top-16 z-40 hidden lg:block">
      <div className="p-4">
        <h3 className="text-sm font-semibold text-muted-foreground mb-4 uppercase tracking-wider">
          Navigation
        </h3>
        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.href}>
              <Link href={item.href}>
                <a
                  className={cn(
                    "flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors",
                    location === item.href
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                  data-testid={`nav-${item.label.toLowerCase()}`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </a>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
