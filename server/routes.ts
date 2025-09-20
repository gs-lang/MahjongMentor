import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertUserSchema, 
  insertUserProgressSchema, 
  insertQuizAttemptSchema,
  insertSkillSchema,
  insertDatabaseLessonStepSchema,
  insertUserDailyStatsSchema,
  insertXpEventSchema
} from "@shared/schema";
import { z } from "zod";

// Date validation schema
const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format");
const dateTimeSchema = z.string().datetime("Date must be in ISO 8601 format");

export async function registerRoutes(app: Express): Promise<Server> {
  // Get current user (for demo, returns Sarah)
  app.get("/api/current-user", async (req, res) => {
    try {
      const user = await storage.getUserByEmail("sarah@example.com");
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // User routes
  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const user = await storage.createUser(userData);
      res.status(201).json(user);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/users/:id", async (req, res) => {
    try {
      const updates = req.body;
      const user = await storage.updateUser(req.params.id, updates);
      res.json(user);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Lesson routes
  app.get("/api/lessons", async (req, res) => {
    try {
      const lessons = await storage.getLessons();
      res.json(lessons);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/lessons/:id", async (req, res) => {
    try {
      const lesson = await storage.getLesson(req.params.id);
      if (!lesson) {
        return res.status(404).json({ message: "Lesson not found" });
      }
      res.json(lesson);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Quiz routes
  app.get("/api/quizzes", async (req, res) => {
    try {
      const quizzes = await storage.getQuizzes();
      res.json(quizzes);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/quizzes/:id", async (req, res) => {
    try {
      const quiz = await storage.getQuiz(req.params.id);
      if (!quiz) {
        return res.status(404).json({ message: "Quiz not found" });
      }
      res.json(quiz);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/lessons/:lessonId/quiz", async (req, res) => {
    try {
      const quiz = await storage.getQuizByLessonId(req.params.lessonId);
      if (!quiz) {
        return res.status(404).json({ message: "Quiz not found for this lesson" });
      }
      res.json(quiz);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Progress routes
  app.get("/api/users/:userId/progress", async (req, res) => {
    try {
      const progress = await storage.getUserProgress(req.params.userId);
      res.json(progress);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/users/:userId/progress/:lessonId", async (req, res) => {
    try {
      const progress = await storage.getUserLessonProgress(req.params.userId, req.params.lessonId);
      if (!progress) {
        return res.status(404).json({ message: "Progress not found" });
      }
      res.json(progress);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/users/:userId/progress", async (req, res) => {
    try {
      const progressData = insertUserProgressSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const progress = await storage.createUserProgress(progressData);
      res.status(201).json(progress);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/progress/:id", async (req, res) => {
    try {
      const updates = req.body;
      const progress = await storage.updateUserProgress(req.params.id, updates);
      res.json(progress);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Quiz attempt routes
  app.get("/api/users/:userId/quiz-attempts", async (req, res) => {
    try {
      const attempts = await storage.getQuizAttempts(req.params.userId);
      res.json(attempts);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/users/:userId/quiz-attempts", async (req, res) => {
    try {
      const attemptData = insertQuizAttemptSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const attempt = await storage.createQuizAttempt(attemptData);
      res.status(201).json(attempt);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Achievement routes
  app.get("/api/achievements", async (req, res) => {
    try {
      const achievements = await storage.getAchievements();
      res.json(achievements);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/users/:userId/achievements", async (req, res) => {
    try {
      const userAchievements = await storage.getUserAchievements(req.params.userId);
      res.json(userAchievements);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Skills routes
  app.get("/api/skills", async (req, res) => {
    try {
      const category = req.query.category as string;
      const skills = category 
        ? await storage.getSkillsByCategory(category)
        : await storage.getSkills();
      res.json(skills);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/skills/:id", async (req, res) => {
    try {
      const skill = await storage.getSkill(req.params.id);
      if (!skill) {
        return res.status(404).json({ message: "Skill not found" });
      }
      res.json(skill);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/skills", async (req, res) => {
    try {
      const skillData = insertSkillSchema.parse(req.body);
      const skill = await storage.createSkill(skillData);
      res.status(201).json(skill);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/skills/:id", async (req, res) => {
    try {
      const updateSchema = insertSkillSchema.partial();
      const updates = updateSchema.parse(req.body);
      const skill = await storage.updateSkill(req.params.id, updates);
      res.json(skill);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      if (error.message === "Skill not found") {
        return res.status(404).json({ message: error.message });
      }
      res.status(500).json({ message: error.message });
    }
  });

  // Lesson steps routes
  app.get("/api/lessons/:lessonId/steps", async (req, res) => {
    try {
      const steps = await storage.getLessonSteps(req.params.lessonId);
      res.json(steps);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/lesson-steps/:id", async (req, res) => {
    try {
      const step = await storage.getLessonStep(req.params.id);
      if (!step) {
        return res.status(404).json({ message: "Lesson step not found" });
      }
      res.json(step);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/lessons/:lessonId/steps", async (req, res) => {
    try {
      const stepData = insertDatabaseLessonStepSchema.parse({
        ...req.body,
        lessonId: req.params.lessonId
      });
      const step = await storage.createLessonStep(stepData);
      res.status(201).json(step);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/lesson-steps/:id", async (req, res) => {
    try {
      const updateSchema = insertDatabaseLessonStepSchema.partial();
      const updates = updateSchema.parse(req.body);
      const step = await storage.updateLessonStep(req.params.id, updates);
      res.json(step);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      if (error.message === "Lesson step not found") {
        return res.status(404).json({ message: error.message });
      }
      res.status(500).json({ message: error.message });
    }
  });

  // User daily stats routes
  app.get("/api/users/:userId/daily-stats", async (req, res) => {
    try {
      const date = req.query.date as string;
      if (date) {
        // Validate date format if provided
        const validDate = dateSchema.parse(date);
        const stats = await storage.getUserDailyStats(req.params.userId, validDate);
        res.json(stats);
      } else {
        // Return all daily stats for the user
        const stats = await storage.getUserDailyStats(req.params.userId);
        res.json(stats);
      }
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid date format", errors: error.errors });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/users/:userId/daily-stats/:date", async (req, res) => {
    try {
      const validDate = dateSchema.parse(req.params.date);
      const stats = await storage.getUserDailyStatsForDate(req.params.userId, validDate);
      if (!stats) {
        return res.status(404).json({ message: "Daily stats not found" });
      }
      res.json(stats);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid date format", errors: error.errors });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/users/:userId/daily-stats", async (req, res) => {
    try {
      const statsData = insertUserDailyStatsSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const stats = await storage.createUserDailyStats(statsData);
      res.status(201).json(stats);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.patch("/api/daily-stats/:id", async (req, res) => {
    try {
      const updateSchema = insertUserDailyStatsSchema.partial();
      const updates = updateSchema.parse(req.body);
      const stats = await storage.updateUserDailyStats(req.params.id, updates);
      res.json(stats);
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid data", errors: error.errors });
      }
      if (error.message === "User daily stats not found") {
        return res.status(404).json({ message: error.message });
      }
      res.status(500).json({ message: error.message });
    }
  });

  // XP events routes
  app.get("/api/users/:userId/xp-events", async (req, res) => {
    try {
      const startDate = req.query.startDate as string;
      const endDate = req.query.endDate as string;
      
      if (startDate && endDate) {
        // Validate date formats if provided
        const validStartDate = dateTimeSchema.parse(startDate);
        const validEndDate = dateTimeSchema.parse(endDate);
        const events = await storage.getUserXpEventsInDateRange(req.params.userId, validStartDate, validEndDate);
        res.json(events);
      } else if (startDate || endDate) {
        // If only one date is provided, return an error
        return res.status(400).json({ message: "Both startDate and endDate must be provided for date range filtering" });
      } else {
        // Return all XP events for the user
        const events = await storage.getXpEvents(req.params.userId);
        res.json(events);
      }
    } catch (error: any) {
      if (error.name === "ZodError") {
        return res.status(400).json({ message: "Invalid date format", errors: error.errors });
      }
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/users/:userId/xp-events", async (req, res) => {
    try {
      const eventData = insertXpEventSchema.parse({
        ...req.body,
        userId: req.params.userId
      });
      const event = await storage.createXpEvent(eventData);
      res.status(201).json(event);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Mahjong tiles data endpoint
  app.get("/api/tiles", async (req, res) => {
    try {
      const tiles = [
        // Character tiles (Wan)
        { id: "char-1", type: "character", suit: "wan", value: 1, symbol: "一", name: "One of Characters" },
        { id: "char-2", type: "character", suit: "wan", value: 2, symbol: "二", name: "Two of Characters" },
        { id: "char-3", type: "character", suit: "wan", value: 3, symbol: "三", name: "Three of Characters" },
        { id: "char-4", type: "character", suit: "wan", value: 4, symbol: "四", name: "Four of Characters" },
        { id: "char-5", type: "character", suit: "wan", value: 5, symbol: "五", name: "Five of Characters" },
        { id: "char-6", type: "character", suit: "wan", value: 6, symbol: "六", name: "Six of Characters" },
        { id: "char-7", type: "character", suit: "wan", value: 7, symbol: "七", name: "Seven of Characters" },
        { id: "char-8", type: "character", suit: "wan", value: 8, symbol: "八", name: "Eight of Characters" },
        { id: "char-9", type: "character", suit: "wan", value: 9, symbol: "九", name: "Nine of Characters" },
        
        // Bamboo tiles (Tong/Suo)
        { id: "bamboo-1", type: "bamboo", suit: "suo", value: 1, symbol: "🀐", name: "One of Bamboos" },
        { id: "bamboo-2", type: "bamboo", suit: "suo", value: 2, symbol: "🀑", name: "Two of Bamboos" },
        { id: "bamboo-3", type: "bamboo", suit: "suo", value: 3, symbol: "🀒", name: "Three of Bamboos" },
        { id: "bamboo-4", type: "bamboo", suit: "suo", value: 4, symbol: "🀓", name: "Four of Bamboos" },
        { id: "bamboo-5", type: "bamboo", suit: "suo", value: 5, symbol: "🀔", name: "Five of Bamboos" },
        { id: "bamboo-6", type: "bamboo", suit: "suo", value: 6, symbol: "🀕", name: "Six of Bamboos" },
        { id: "bamboo-7", type: "bamboo", suit: "suo", value: 7, symbol: "🀖", name: "Seven of Bamboos" },
        { id: "bamboo-8", type: "bamboo", suit: "suo", value: 8, symbol: "🀗", name: "Eight of Bamboos" },
        { id: "bamboo-9", type: "bamboo", suit: "suo", value: 9, symbol: "🀘", name: "Nine of Bamboos" },
        
        // Circle tiles (Tong)
        { id: "circle-1", type: "circle", suit: "tong", value: 1, symbol: "🀇", name: "One of Circles" },
        { id: "circle-2", type: "circle", suit: "tong", value: 2, symbol: "🀈", name: "Two of Circles" },
        { id: "circle-3", type: "circle", suit: "tong", value: 3, symbol: "🀉", name: "Three of Circles" },
        { id: "circle-4", type: "circle", suit: "tong", value: 4, symbol: "🀊", name: "Four of Circles" },
        { id: "circle-5", type: "circle", suit: "tong", value: 5, symbol: "🀋", name: "Five of Circles" },
        { id: "circle-6", type: "circle", suit: "tong", value: 6, symbol: "🀌", name: "Six of Circles" },
        { id: "circle-7", type: "circle", suit: "tong", value: 7, symbol: "🀍", name: "Seven of Circles" },
        { id: "circle-8", type: "circle", suit: "tong", value: 8, symbol: "🀎", name: "Eight of Circles" },
        { id: "circle-9", type: "circle", suit: "tong", value: 9, symbol: "🀏", name: "Nine of Circles" },
        
        // Wind tiles
        { id: "wind-east", type: "wind", suit: "feng", value: "east", symbol: "🀀", name: "East Wind" },
        { id: "wind-south", type: "wind", suit: "feng", value: "south", symbol: "🀁", name: "South Wind" },
        { id: "wind-west", type: "wind", suit: "feng", value: "west", symbol: "🀂", name: "West Wind" },
        { id: "wind-north", type: "wind", suit: "feng", value: "north", symbol: "🀃", name: "North Wind" },
        
        // Dragon tiles
        { id: "dragon-red", type: "dragon", suit: "sanyuan", value: "red", symbol: "🀄", name: "Red Dragon" },
        { id: "dragon-green", type: "dragon", suit: "sanyuan", value: "green", symbol: "🀅", name: "Green Dragon" },
        { id: "dragon-white", type: "dragon", suit: "sanyuan", value: "white", symbol: "🀆", name: "White Dragon" },
      ];
      
      res.json(tiles);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Generate quiz questions endpoint
  app.get("/api/quiz-questions/:type", async (req, res) => {
    try {
      const type = req.params.type;
      const difficulty = req.query.difficulty as string || "easy";
      
      // Sample quiz questions based on type
      const questions = [
        {
          id: "q1",
          question: "Which tile is the 'Red Dragon'?",
          type: "tile-recognition",
          correctAnswer: "dragon-red",
          explanation: "The Red Dragon (🀄) is one of the three dragon tiles in mahjong, representing the center or middle.",
          tiles: [
            { id: "char-1", symbol: "一" },
            { id: "dragon-red", symbol: "🀄" },
            { id: "dragon-green", symbol: "🀅" },
            { id: "dragon-white", symbol: "🀆" },
            { id: "circle-1", symbol: "🀇" },
            { id: "bamboo-1", symbol: "🀐" }
          ],
          difficulty
        }
      ];
      
      res.json(questions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
