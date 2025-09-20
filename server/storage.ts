import { 
  type User, 
  type InsertUser, 
  type Lesson, 
  type InsertLesson,
  type Quiz,
  type InsertQuiz,
  type UserProgress,
  type InsertUserProgress,
  type QuizAttempt,
  type InsertQuizAttempt,
  type Achievement,
  type InsertAchievement,
  type UserAchievement,
  type InsertUserAchievement,
  type MahjongTile,
  type QuizQuestion,
  type LessonStep,
  users,
  lessons,
  quizzes,
  userProgress,
  quizAttempts,
  achievements,
  userAchievements
} from "@shared/schema";
import { randomUUID } from "crypto";
import { db } from "./db";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User>;

  // Lesson methods
  getLessons(): Promise<Lesson[]>;
  getLesson(id: string): Promise<Lesson | undefined>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;

  // Quiz methods
  getQuizzes(): Promise<Quiz[]>;
  getQuiz(id: string): Promise<Quiz | undefined>;
  getQuizByLessonId(lessonId: string): Promise<Quiz | undefined>;
  createQuiz(quiz: InsertQuiz): Promise<Quiz>;

  // Progress methods
  getUserProgress(userId: string): Promise<UserProgress[]>;
  getUserLessonProgress(userId: string, lessonId: string): Promise<UserProgress | undefined>;
  createUserProgress(progress: InsertUserProgress): Promise<UserProgress>;
  updateUserProgress(id: string, updates: Partial<UserProgress>): Promise<UserProgress>;

  // Quiz attempt methods
  getQuizAttempts(userId: string): Promise<QuizAttempt[]>;
  createQuizAttempt(attempt: InsertQuizAttempt): Promise<QuizAttempt>;

  // Achievement methods
  getAchievements(): Promise<Achievement[]>;
  getUserAchievements(userId: string): Promise<UserAchievement[]>;
  createUserAchievement(userAchievement: InsertUserAchievement): Promise<UserAchievement>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    if (!user) throw new Error("User not found");
    return user;
  }

  async getLessons(): Promise<Lesson[]> {
    return await db.select().from(lessons).orderBy(lessons.order);
  }

  async getLesson(id: string): Promise<Lesson | undefined> {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    return lesson || undefined;
  }

  async createLesson(insertLesson: InsertLesson): Promise<Lesson> {
    const [lesson] = await db
      .insert(lessons)
      .values(insertLesson)
      .returning();
    return lesson;
  }

  async getQuizzes(): Promise<Quiz[]> {
    return await db.select().from(quizzes);
  }

  async getQuiz(id: string): Promise<Quiz | undefined> {
    const [quiz] = await db.select().from(quizzes).where(eq(quizzes.id, id));
    return quiz || undefined;
  }

  async getQuizByLessonId(lessonId: string): Promise<Quiz | undefined> {
    const [quiz] = await db.select().from(quizzes).where(eq(quizzes.lessonId, lessonId));
    return quiz || undefined;
  }

  async createQuiz(insertQuiz: InsertQuiz): Promise<Quiz> {
    const [quiz] = await db
      .insert(quizzes)
      .values(insertQuiz)
      .returning();
    return quiz;
  }

  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return await db.select().from(userProgress).where(eq(userProgress.userId, userId));
  }

  async getUserLessonProgress(userId: string, lessonId: string): Promise<UserProgress | undefined> {
    const [progress] = await db
      .select()
      .from(userProgress)
      .where(and(eq(userProgress.userId, userId), eq(userProgress.lessonId, lessonId)));
    return progress || undefined;
  }

  async createUserProgress(insertProgress: InsertUserProgress): Promise<UserProgress> {
    const [progress] = await db
      .insert(userProgress)
      .values(insertProgress)
      .returning();
    return progress;
  }

  async updateUserProgress(id: string, updates: Partial<UserProgress>): Promise<UserProgress> {
    const [progress] = await db
      .update(userProgress)
      .set(updates)
      .where(eq(userProgress.id, id))
      .returning();
    if (!progress) throw new Error("Progress not found");
    return progress;
  }

  async getQuizAttempts(userId: string): Promise<QuizAttempt[]> {
    return await db.select().from(quizAttempts).where(eq(quizAttempts.userId, userId));
  }

  async createQuizAttempt(insertAttempt: InsertQuizAttempt): Promise<QuizAttempt> {
    const [attempt] = await db
      .insert(quizAttempts)
      .values(insertAttempt)
      .returning();
    return attempt;
  }

  async getAchievements(): Promise<Achievement[]> {
    return await db.select().from(achievements);
  }

  async getUserAchievements(userId: string): Promise<UserAchievement[]> {
    return await db.select().from(userAchievements).where(eq(userAchievements.userId, userId));
  }

  async createUserAchievement(insertUserAchievement: InsertUserAchievement): Promise<UserAchievement> {
    const [userAchievement] = await db
      .insert(userAchievements)
      .values(insertUserAchievement)
      .returning();
    return userAchievement;
  }
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private lessons: Map<string, Lesson> = new Map();
  private quizzes: Map<string, Quiz> = new Map();
  private userProgress: Map<string, UserProgress> = new Map();
  private quizAttempts: Map<string, QuizAttempt> = new Map();
  private achievements: Map<string, Achievement> = new Map();
  private userAchievements: Map<string, UserAchievement> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Create sample user
    const user: User = {
      id: "user-1",
      username: "sarah",
      email: "sarah@example.com",
      xp: 1250,
      streak: 7,
      completedLessons: 12,
      accuracy: 94,
      studyTime: 750,
      achievements: [],
      createdAt: new Date(),
    };
    this.users.set(user.id, user);

    // Create sample lessons
    const lessons: Lesson[] = [
      {
        id: "lesson-1",
        title: "Basic Tiles & Suits",
        description: "Learn the fundamental tile types: Characters, Bamboos, and Circles.",
        category: "tiles",
        order: 1,
        content: {
          steps: [
            {
              id: "step-1",
              title: "Introduction to Mahjong Tiles",
              content: "Mahjong is played with 144 tiles divided into different suits and honors.",
              interactive: false
            }
          ]
        },
        isLocked: false,
        estimatedTime: 15,
      },
      {
        id: "lesson-2", 
        title: "Tile Recognition Quiz",
        description: "Test your ability to identify different mahjong tiles quickly.",
        category: "recognition",
        order: 2,
        content: {
          steps: [
            {
              id: "step-1",
              title: "Tile Recognition Practice",
              content: "Practice identifying tiles by their symbols and meanings.",
              interactive: true
            }
          ]
        },
        isLocked: false,
        estimatedTime: 20,
      },
      {
        id: "lesson-3",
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
            }
          ]
        },
        isLocked: true,
        estimatedTime: 25,
      }
    ];

    lessons.forEach(lesson => this.lessons.set(lesson.id, lesson));

    // Create sample achievements
    const achievements: Achievement[] = [
      {
        id: "achievement-1",
        name: "Tile Master",
        description: "Correctly identified 100 tiles in a row",
        icon: "fas fa-star",
        category: "recognition",
        requirement: { type: "consecutive_correct", count: 100 }
      },
      {
        id: "achievement-2", 
        name: "Week Warrior",
        description: "Completed lessons for 7 days straight",
        icon: "fas fa-fire",
        category: "consistency",
        requirement: { type: "daily_streak", days: 7 }
      },
      {
        id: "achievement-3",
        name: "Quick Learner",
        description: "Completed Basic Tiles module in under 2 hours",
        icon: "fas fa-graduation-cap", 
        category: "speed",
        requirement: { type: "lesson_time", lessonId: "lesson-1", maxTime: 120 }
      }
    ];

    achievements.forEach(achievement => this.achievements.set(achievement.id, achievement));

    // Create sample progress
    const progress: UserProgress = {
      id: "progress-1",
      userId: "user-1",
      lessonId: "lesson-1",
      completed: true,
      score: 95,
      timeSpent: 900,
      completedAt: new Date(),
    };
    this.userProgress.set(progress.id, progress);
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      xp: 0,
      streak: 0,
      completedLessons: 0,
      accuracy: 0,
      studyTime: 0,
      achievements: [],
      createdAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User> {
    const user = this.users.get(id);
    if (!user) throw new Error("User not found");
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getLessons(): Promise<Lesson[]> {
    return Array.from(this.lessons.values()).sort((a, b) => a.order - b.order);
  }

  async getLesson(id: string): Promise<Lesson | undefined> {
    return this.lessons.get(id);
  }

  async createLesson(insertLesson: InsertLesson): Promise<Lesson> {
    const id = randomUUID();
    const lesson: Lesson = { 
      ...insertLesson, 
      id,
      isLocked: insertLesson.isLocked ?? true,
      estimatedTime: insertLesson.estimatedTime ?? 0
    };
    this.lessons.set(id, lesson);
    return lesson;
  }

  async getQuizzes(): Promise<Quiz[]> {
    return Array.from(this.quizzes.values());
  }

  async getQuiz(id: string): Promise<Quiz | undefined> {
    return this.quizzes.get(id);
  }

  async getQuizByLessonId(lessonId: string): Promise<Quiz | undefined> {
    return Array.from(this.quizzes.values()).find(quiz => quiz.lessonId === lessonId);
  }

  async createQuiz(insertQuiz: InsertQuiz): Promise<Quiz> {
    const id = randomUUID();
    const quiz: Quiz = { 
      ...insertQuiz, 
      id,
      lessonId: insertQuiz.lessonId ?? null,
      timeLimit: insertQuiz.timeLimit ?? 300,
      passingScore: insertQuiz.passingScore ?? 70
    };
    this.quizzes.set(id, quiz);
    return quiz;
  }

  async getUserProgress(userId: string): Promise<UserProgress[]> {
    return Array.from(this.userProgress.values()).filter(progress => progress.userId === userId);
  }

  async getUserLessonProgress(userId: string, lessonId: string): Promise<UserProgress | undefined> {
    return Array.from(this.userProgress.values()).find(
      progress => progress.userId === userId && progress.lessonId === lessonId
    );
  }

  async createUserProgress(insertProgress: InsertUserProgress): Promise<UserProgress> {
    const id = randomUUID();
    const progress: UserProgress = { 
      ...insertProgress, 
      id,
      lessonId: insertProgress.lessonId ?? null,
      userId: insertProgress.userId ?? null,
      completed: insertProgress.completed ?? false,
      score: insertProgress.score ?? 0,
      timeSpent: insertProgress.timeSpent ?? 0,
      completedAt: insertProgress.completed ? new Date() : null
    };
    this.userProgress.set(id, progress);
    return progress;
  }

  async updateUserProgress(id: string, updates: Partial<UserProgress>): Promise<UserProgress> {
    const progress = this.userProgress.get(id);
    if (!progress) throw new Error("Progress not found");
    
    const updatedProgress = { 
      ...progress, 
      ...updates,
      lessonId: updates.lessonId ?? progress.lessonId ?? null,
      userId: updates.userId ?? progress.userId ?? null,
      completed: updates.completed ?? progress.completed ?? false,
      score: updates.score ?? progress.score ?? 0,
      timeSpent: updates.timeSpent ?? progress.timeSpent ?? 0,
      completedAt: updates.completed ? new Date() : progress.completedAt
    };
    this.userProgress.set(id, updatedProgress);
    return updatedProgress;
  }

  async getQuizAttempts(userId: string): Promise<QuizAttempt[]> {
    return Array.from(this.quizAttempts.values()).filter(attempt => attempt.userId === userId);
  }

  async createQuizAttempt(insertAttempt: InsertQuizAttempt): Promise<QuizAttempt> {
    const id = randomUUID();
    const attempt: QuizAttempt = { 
      ...insertAttempt, 
      id,
      userId: insertAttempt.userId ?? null,
      quizId: insertAttempt.quizId ?? null,
      completedAt: new Date()
    };
    this.quizAttempts.set(id, attempt);
    return attempt;
  }

  async getAchievements(): Promise<Achievement[]> {
    return Array.from(this.achievements.values());
  }

  async getUserAchievements(userId: string): Promise<UserAchievement[]> {
    return Array.from(this.userAchievements.values()).filter(
      userAchievement => userAchievement.userId === userId
    );
  }

  async createUserAchievement(insertUserAchievement: InsertUserAchievement): Promise<UserAchievement> {
    const id = randomUUID();
    const userAchievement: UserAchievement = { 
      ...insertUserAchievement, 
      id,
      userId: insertUserAchievement.userId ?? null,
      achievementId: insertUserAchievement.achievementId ?? null,
      unlockedAt: new Date()
    };
    this.userAchievements.set(id, userAchievement);
    return userAchievement;
  }
}

export const storage = new DatabaseStorage();
