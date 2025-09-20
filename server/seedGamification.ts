import { db } from "./db";
import { eq } from "drizzle-orm";
import { 
  users, 
  lessons,
  skills,
  lessonSteps,
  userDailyStats,
  xpEvents
} from "@shared/schema";

export async function seedGamificationData() {
  console.log("Seeding gamification data...");

  // Get the existing user
  const [user] = await db.select().from(users).where(eq(users.username, "sarah"));
  
  if (!user) {
    throw new Error("User 'sarah' not found. Please run the main seed first.");
  }

  console.log(`Found user: ${user.username} (${user.id})`);

  // Get existing lessons to reference
  const existingLessons = await db.select().from(lessons).orderBy(lessons.order);
  console.log(`Found ${existingLessons.length} existing lessons`);

  // Create skills for the skill tree
  const skillsData = [
    {
      title: "Tile Basics",
      category: "tiles",
      order: 1,
      lessonId: existingLessons[0]?.id || null,
      icon: "🀄",
      isCheckpoint: false,
    },
    {
      title: "Number Recognition",
      category: "recognition",
      order: 2,
      lessonId: existingLessons[1]?.id || null,
      icon: "🔢",
      isCheckpoint: false,
    },
    {
      title: "Honor Tiles",
      category: "tiles",
      order: 3,
      lessonId: existingLessons[2]?.id || null,
      icon: "🌪️",
      isCheckpoint: true,
    },
    {
      title: "Tile Matching",
      category: "recognition",
      order: 4,
      icon: "🎯",
      isCheckpoint: false,
    },
    {
      title: "Basic Hands",
      category: "strategy",
      order: 5,
      icon: "🤝",
      isCheckpoint: true,
    },
    {
      title: "Winning Hands",
      category: "strategy",
      order: 6,
      icon: "🏆",
      isCheckpoint: true,
    },
  ];

  console.log("Creating skills...");
  const createdSkills = await db.insert(skills).values(skillsData).returning();
  console.log(`Created ${createdSkills.length} skills`);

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

  let createdLessonSteps: any[] = [];
  if (lessonStepsData.length > 0) {
    console.log("Creating lesson steps...");
    createdLessonSteps = await db.insert(lessonSteps).values(lessonStepsData).returning();
    console.log(`Created ${createdLessonSteps.length} lesson steps`);
  }

  // Create initial user daily stats
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  console.log("Creating user daily stats...");
  await db.insert(userDailyStats).values([
    {
      userId: user.id,
      date: yesterday.toISOString().split('T')[0], // Format as YYYY-MM-DD
      xpEarned: 300,
      heartsUsed: 2,
      goalMet: true,
    },
    {
      userId: user.id,
      date: today.toISOString().split('T')[0], // Format as YYYY-MM-DD
      xpEarned: 150,
      heartsUsed: 1,
      goalMet: false,
    },
  ]);

  // Create some XP events
  console.log("Creating XP events...");
  await db.insert(xpEvents).values([
    {
      userId: user.id,
      source: "step",
      amount: 100,
      meta: { skillId: createdSkills[0]?.id, description: "Completed 'Tile Basics' skill" },
    },
    {
      userId: user.id,
      source: "quiz",
      amount: 10,
      meta: { description: "Correct answer: Red Dragon identification" },
    },
    {
      userId: user.id,
      source: "streak",
      amount: 50,
      meta: { streakDays: 7, description: "7-day streak bonus" },
    },
    {
      userId: user.id,
      source: "step",
      amount: 150,
      meta: { skillId: createdSkills[1]?.id, description: "Completed 'Number Recognition' skill" },
    },
  ]);

  console.log("Gamification data seeded successfully!");
  return { 
    user, 
    skills: createdSkills,
    lessonSteps: createdLessonSteps
  };
}

// Run the seeding if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  seedGamificationData()
    .then(() => {
      console.log("Gamification seed completed successfully");
      process.exit(0);
    })
    .catch((error) => {
      console.error("Gamification seed failed:", error);
      process.exit(1);
    });
}