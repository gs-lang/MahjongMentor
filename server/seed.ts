import { db } from "./db";
import { 
  users, 
  lessons, 
  quizzes, 
  achievements, 
  userProgress,
  userAchievements 
} from "@shared/schema";

export async function seedDatabase() {
  console.log("Seeding database with initial data...");

  // Create sample user
  const [user] = await db.insert(users).values({
    username: "sarah",
    email: "sarah@example.com",
    xp: 1250,
    streak: 7,
    completedLessons: 12,
    accuracy: 94,
    studyTime: 750,
    achievements: []
  }).returning();

  // Create sample lessons
  const lessonData = [
    {
      title: "Basic Tiles & Suits",
      description: "Learn the fundamental tile types: Characters, Bamboos, and Circles.",
      category: "tiles",
      order: 1,
      content: {
        steps: [
          {
            id: "step-1",
            title: "Introduction to Mahjong Tiles",
            content: "Mahjong is played with 144 tiles divided into different suits and honors. Understanding these tiles is the foundation of learning mahjong.",
            interactive: false
          },
          {
            id: "step-2", 
            title: "The Three Suits",
            content: "Characters (Wan): Represented by Chinese numerals. Bamboos (Suo): Represented by bamboo sticks. Circles (Tong): Represented by circular patterns.",
            interactive: false
          },
          {
            id: "step-3",
            title: "Honor Tiles",
            content: "Wind Tiles: East, South, West, North. Dragon Tiles: Red, Green, White.",
            interactive: false
          }
        ]
      },
      isLocked: false,
      estimatedTime: 15,
    },
    {
      title: "Tile Recognition Quiz",
      description: "Test your ability to identify different mahjong tiles quickly.",
      category: "recognition",
      order: 2,
      content: {
        steps: [
          {
            id: "step-1",
            title: "Tile Recognition Practice",
            content: "Practice identifying tiles by their symbols and meanings. This interactive quiz will help you recognize tiles quickly and accurately.",
            interactive: true
          }
        ]
      },
      isLocked: false,
      estimatedTime: 20,
    },
    {
      title: "Hand Evaluation",
      description: "Learn to evaluate winning hands and calculate scores.",
      category: "strategy",
      order: 3,
      content: {
        steps: [
          {
            id: "step-1",
            title: "Understanding Pungs",
            content: "A Pung is three identical tiles. This is one of the basic sets you need to form a winning hand.",
            interactive: true
          },
          {
            id: "step-2",
            title: "Understanding Chows",
            content: "A Chow is three consecutive tiles of the same suit. For example: 1-2-3 of Characters.",
            interactive: true
          }
        ]
      },
      isLocked: true,
      estimatedTime: 25,
    }
  ];

  const createdLessons = await db.insert(lessons).values(lessonData).returning();

  // Create sample quiz for tile recognition
  const [quiz] = await db.insert(quizzes).values({
    lessonId: createdLessons[1].id, // Tile Recognition lesson
    title: "Tile Recognition Challenge",
    questions: {
      questions: [
        {
          id: "q1",
          question: "Which tile is the 'Red Dragon'?",
          type: "tile-recognition",
          correctAnswer: "dragon-red",
          explanation: "The Red Dragon (🀄) is one of the three dragon tiles in mahjong, representing the center or middle.",
          tiles: [
            { id: "char-1", symbol: "一", name: "One of Characters" },
            { id: "dragon-red", symbol: "🀄", name: "Red Dragon" },
            { id: "dragon-green", symbol: "🀅", name: "Green Dragon" },
            { id: "dragon-white", symbol: "🀆", name: "White Dragon" },
            { id: "circle-1", symbol: "🀇", name: "One of Circles" },
            { id: "bamboo-1", symbol: "🀐", name: "One of Bamboos" }
          ],
          difficulty: "easy"
        },
        {
          id: "q2",
          question: "Which tile represents 'East Wind'?",
          type: "tile-recognition",
          correctAnswer: "wind-east",
          explanation: "The East Wind (🀀) is one of the four wind tiles in mahjong.",
          tiles: [
            { id: "wind-east", symbol: "🀀", name: "East Wind" },
            { id: "wind-south", symbol: "🀁", name: "South Wind" },
            { id: "wind-west", symbol: "🀂", name: "West Wind" },
            { id: "wind-north", symbol: "🀃", name: "North Wind" },
            { id: "dragon-red", symbol: "🀄", name: "Red Dragon" },
            { id: "char-5", symbol: "五", name: "Five of Characters" }
          ],
          difficulty: "easy"
        },
        {
          id: "q3",
          question: "Which tile is 'Five of Bamboos'?",
          type: "tile-recognition",
          correctAnswer: "bamboo-5",
          explanation: "The Five of Bamboos (🀔) shows five bamboo sticks arranged vertically.",
          tiles: [
            { id: "bamboo-3", symbol: "🀒", name: "Three of Bamboos" },
            { id: "bamboo-5", symbol: "🀔", name: "Five of Bamboos" },
            { id: "bamboo-7", symbol: "🀖", name: "Seven of Bamboos" },
            { id: "circle-5", symbol: "🀋", name: "Five of Circles" },
            { id: "char-5", symbol: "五", name: "Five of Characters" },
            { id: "bamboo-2", symbol: "🀑", name: "Two of Bamboos" }
          ],
          difficulty: "medium"
        }
      ]
    },
    timeLimit: 300,
    passingScore: 70
  }).returning();

  // Create sample achievements
  const achievementData = [
    {
      name: "Tile Master",
      description: "Correctly identified 100 tiles in a row",
      icon: "fas fa-star",
      category: "recognition",
      requirement: { type: "consecutive_correct", count: 100 }
    },
    {
      name: "Week Warrior",
      description: "Completed lessons for 7 days straight",
      icon: "fas fa-fire",
      category: "consistency",
      requirement: { type: "daily_streak", days: 7 }
    },
    {
      name: "Quick Learner",
      description: "Completed Basic Tiles module in under 2 hours",
      icon: "fas fa-graduation-cap",
      category: "speed",
      requirement: { type: "lesson_time", lessonId: createdLessons[0].id, maxTime: 120 }
    },
    {
      name: "Perfect Score",
      description: "Achieved 100% on any quiz",
      icon: "fas fa-trophy",
      category: "excellence", 
      requirement: { type: "perfect_quiz_score" }
    },
    {
      name: "Dedicated Student",
      description: "Completed 10 lessons",
      icon: "fas fa-book",
      category: "progress",
      requirement: { type: "lessons_completed", count: 10 }
    }
  ];

  const createdAchievements = await db.insert(achievements).values(achievementData).returning();

  // Create sample progress for the user
  await db.insert(userProgress).values({
    userId: user.id,
    lessonId: createdLessons[0].id,
    completed: true,
    score: 95,
    timeSpent: 900,
    completedAt: new Date()
  });

  // Give user some achievements
  await db.insert(userAchievements).values([
    {
      userId: user.id,
      achievementId: createdAchievements[1].id, // Week Warrior
      unlockedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) // 7 days ago
    },
    {
      userId: user.id,
      achievementId: createdAchievements[2].id, // Quick Learner  
      unlockedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) // 14 days ago
    }
  ]);

  console.log("Database seeded successfully!");
  return { user, lessons: createdLessons, quiz, achievements: createdAchievements };
}