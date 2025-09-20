import { db } from "./db";
import { 
  users, 
  lessons, 
  quizzes, 
  achievements, 
  userProgress,
  userAchievements,
  skills,
  lessonSteps,
  userDailyStats,
  xpEvents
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

  // Create skills for the skill tree
  const skillsData = [
    {
      name: "Tile Basics",
      description: "Learn the fundamental mahjong tiles and their meanings",
      icon: "🀄",
      color: "#ff6b6b", // Red/pink
      xpReward: 100,
      position: { x: 0, y: 0 },
      prerequisiteSkills: [],
    },
    {
      name: "Number Recognition",
      description: "Identify numbered tiles in all three suits",
      icon: "🔢", 
      color: "#4ecdc4", // Teal
      xpReward: 150,
      position: { x: 1, y: 0 },
      prerequisiteSkills: [],
    },
    {
      name: "Honor Tiles",
      description: "Master the wind and dragon tiles",
      icon: "🌪️",
      color: "#45b7d1", // Blue
      xpReward: 200,
      position: { x: 0, y: 1 },
      prerequisiteSkills: ["Tile Basics"],
    },
    {
      name: "Tile Matching",
      description: "Learn to identify matching tiles and sets",
      icon: "🎯",
      color: "#96ceb4", // Green
      xpReward: 250,
      position: { x: 1, y: 1 },
      prerequisiteSkills: ["Number Recognition", "Honor Tiles"],
    },
    {
      name: "Basic Hands", 
      description: "Understand pungs, chows, and basic winning patterns",
      icon: "🤝",
      color: "#ffeaa7", // Yellow
      xpReward: 300,
      position: { x: 0, y: 2 },
      prerequisiteSkills: ["Tile Matching"],
    },
    {
      name: "Winning Hands",
      description: "Learn the standard winning hand patterns",
      icon: "🏆",
      color: "#fd79a8", // Pink
      xpReward: 400,
      position: { x: 1, y: 2 },
      prerequisiteSkills: ["Basic Hands"],
    },
  ];

  const createdSkills = await db.insert(skills).values(skillsData).returning();

  // Create lesson steps for the StepRunner
  const lessonStepsData = [
    // Tile Basics skill steps
    {
      skillId: createdSkills[0].id,
      type: "reading",
      title: "Welcome to Mahjong",
      content: "Mahjong is an ancient Chinese tile game played with 144 tiles. Each tile has its own meaning and place in the game. Let's start by learning the basic tile types!",
      order: 1,
    },
    {
      skillId: createdSkills[0].id,
      type: "quiz",
      title: "Identify the Red Dragon",
      content: "Look at these tiles. Which one is the Red Dragon?",
      correctAnswer: 1,
      options: ["🀀 East Wind", "🀄 Red Dragon", "🀅 Green Dragon", "🀆 White Dragon"],
      explanation: "The Red Dragon (🀄) is one of the three dragon tiles. It's also called 'Zhong' meaning center or middle.",
      order: 2,
    },
    {
      skillId: createdSkills[0].id,
      type: "reading",
      title: "The Three Suits", 
      content: "Mahjong has three main suits: Characters (万), Circles (筒), and Bamboos (索). Each suit has tiles numbered 1 through 9.",
      order: 3,
    },
    {
      skillId: createdSkills[0].id,
      type: "quiz",
      title: "Count the Suits",
      content: "How many main suits are there in mahjong?",
      correctAnswer: 1,
      options: ["2 suits", "3 suits", "4 suits", "5 suits"],
      explanation: "There are three main suits: Characters, Circles, and Bamboos. The wind and dragon tiles are honor tiles, not suits.",
      order: 4,
    },

    // Number Recognition skill steps
    {
      skillId: createdSkills[1].id,
      type: "reading",
      title: "Understanding Numbers",
      content: "Each suit has numbered tiles from 1 to 9. Let's learn to recognize them quickly and accurately.",
      order: 1,
    },
    {
      skillId: createdSkills[1].id,
      type: "quiz",
      title: "Identify Five of Circles",
      content: "Which tile shows 'Five of Circles'?",
      correctAnswer: 2,
      options: ["🀈 Two of Circles", "🀉 Three of Circles", "🀋 Five of Circles", "🀌 Six of Circles"],
      explanation: "Five of Circles (🀋) shows five circular patterns arranged in a cross formation.",
      order: 2,
    },
    {
      skillId: createdSkills[1].id,
      type: "quiz",
      title: "Bamboo Numbers",
      content: "What number does this bamboo tile represent? 🀔",
      correctAnswer: 1,
      options: ["3", "5", "7", "9"],
      explanation: "This is Five of Bamboos (🀔), showing five bamboo sticks arranged vertically.",
      order: 3,
    },

    // Honor Tiles skill steps
    {
      skillId: createdSkills[2].id,
      type: "reading",
      title: "Honor Tiles Overview",
      content: "Honor tiles include the four winds (East, South, West, North) and three dragons (Red, Green, White). These tiles have special significance in mahjong.",
      order: 1,
    },
    {
      skillId: createdSkills[2].id,
      type: "quiz",
      title: "Wind Direction",
      content: "Which wind tile is this? 🀀",
      correctAnswer: 0,
      options: ["East Wind", "South Wind", "West Wind", "North Wind"],
      explanation: "This is the East Wind (🀀). In mahjong, East is considered the most important wind as it represents the starting position.",
      order: 2,
    },
    {
      skillId: createdSkills[2].id,
      type: "quiz",
      title: "Dragon Colors",
      content: "How many dragon tiles are there in a complete mahjong set?",
      correctAnswer: 2,
      options: ["2 dragons", "3 dragons", "4 dragons", "6 dragons"],
      explanation: "There are 3 different dragons (Red, Green, White), and 4 copies of each, making 12 dragon tiles total in a set.",
      order: 3,
    },
  ];

  const createdLessonSteps = await db.insert(lessonSteps).values(lessonStepsData).returning();

  // Create initial user daily stats
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  await db.insert(userDailyStats).values([
    {
      userId: user.id,
      date: yesterday,
      xpEarned: 300,
      heartsUsed: 2,
      lessonsCompleted: 2,
      streakCount: 6,
    },
    {
      userId: user.id,
      date: today,
      xpEarned: 150,
      heartsUsed: 1,
      lessonsCompleted: 1,
      streakCount: 7,
    },
  ]);

  // Create some XP events
  await db.insert(xpEvents).values([
    {
      userId: user.id,
      type: "lesson_completed",
      amount: 100,
      description: "Completed 'Tile Basics' skill",
      metadata: { skillId: createdSkills[0].id },
    },
    {
      userId: user.id,
      type: "correct_answer",
      amount: 10,
      description: "Correct answer: Red Dragon identification",
      metadata: { stepId: createdLessonSteps[1].id },
    },
    {
      userId: user.id,
      type: "streak_bonus",
      amount: 50,
      description: "7-day streak bonus",
      metadata: { streakDays: 7 },
    },
    {
      userId: user.id,
      type: "lesson_completed",
      amount: 150,
      description: "Completed 'Number Recognition' skill",
      metadata: { skillId: createdSkills[1].id },
    },
  ]);

  console.log("Database seeded successfully with gamification data!");
  return { 
    user, 
    lessons: createdLessons, 
    quiz, 
    achievements: createdAchievements,
    skills: createdSkills,
    lessonSteps: createdLessonSteps
  };
}