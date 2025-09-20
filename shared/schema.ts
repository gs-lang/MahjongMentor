import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  email: text("email").notNull().unique(),
  xp: integer("xp").default(0),
  streak: integer("streak").default(0),
  completedLessons: integer("completed_lessons").default(0),
  accuracy: integer("accuracy").default(0),
  studyTime: integer("study_time").default(0), // in minutes
  achievements: jsonb("achievements").default([]),
  createdAt: timestamp("created_at").default(sql`now()`),
});

export const lessons = pgTable("lessons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // 'tiles', 'rules', 'strategy', etc.
  order: integer("order").notNull(),
  content: jsonb("content").notNull(), // lesson steps and content
  isLocked: boolean("is_locked").default(true),
  estimatedTime: integer("estimated_time").default(0), // in minutes
});

export const quizzes = pgTable("quizzes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  lessonId: varchar("lesson_id").references(() => lessons.id),
  title: text("title").notNull(),
  questions: jsonb("questions").notNull(),
  timeLimit: integer("time_limit").default(300), // in seconds
  passingScore: integer("passing_score").default(70),
});

export const userProgress = pgTable("user_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  lessonId: varchar("lesson_id").references(() => lessons.id),
  completed: boolean("completed").default(false),
  score: integer("score").default(0),
  timeSpent: integer("time_spent").default(0), // in seconds
  completedAt: timestamp("completed_at"),
});

export const quizAttempts = pgTable("quiz_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  quizId: varchar("quiz_id").references(() => quizzes.id),
  score: integer("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  timeSpent: integer("time_spent").notNull(), // in seconds
  answers: jsonb("answers").notNull(),
  completedAt: timestamp("completed_at").default(sql`now()`),
});

export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  category: text("category").notNull(),
  requirement: jsonb("requirement").notNull(),
});

export const userAchievements = pgTable("user_achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  achievementId: varchar("achievement_id").references(() => achievements.id),
  unlockedAt: timestamp("unlocked_at").default(sql`now()`),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});

export const insertLessonSchema = createInsertSchema(lessons).omit({
  id: true,
});

export const insertQuizSchema = createInsertSchema(quizzes).omit({
  id: true,
});

export const insertUserProgressSchema = createInsertSchema(userProgress).omit({
  id: true,
  completedAt: true,
});

export const insertQuizAttemptSchema = createInsertSchema(quizAttempts).omit({
  id: true,
  completedAt: true,
});

export const insertAchievementSchema = createInsertSchema(achievements).omit({
  id: true,
});

export const insertUserAchievementSchema = createInsertSchema(userAchievements).omit({
  id: true,
  unlockedAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Lesson = typeof lessons.$inferSelect;
export type InsertLesson = z.infer<typeof insertLessonSchema>;
export type Quiz = typeof quizzes.$inferSelect;
export type InsertQuiz = z.infer<typeof insertQuizSchema>;
export type UserProgress = typeof userProgress.$inferSelect;
export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;
export type QuizAttempt = typeof quizAttempts.$inferSelect;
export type InsertQuizAttempt = z.infer<typeof insertQuizAttemptSchema>;
export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = z.infer<typeof insertAchievementSchema>;
export type UserAchievement = typeof userAchievements.$inferSelect;
export type InsertUserAchievement = z.infer<typeof insertUserAchievementSchema>;

// Mahjong-specific types
export type TileType = 'character' | 'bamboo' | 'circle' | 'wind' | 'dragon' | 'flower';
export type TileSuit = 'wan' | 'tong' | 'suo' | 'feng' | 'sanyuan' | 'hua';

export interface MahjongTile {
  id: string;
  type: TileType;
  suit: TileSuit;
  value: number | string;
  symbol: string;
  name: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  type: 'tile-recognition' | 'rule-knowledge' | 'hand-evaluation';
  options?: string[];
  correctAnswer: string | number;
  explanation: string;
  tiles?: MahjongTile[];
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface LessonStep {
  id: string;
  title: string;
  content: string;
  tiles?: MahjongTile[];
  interactive?: boolean;
  quiz?: QuizQuestion[];
}

export interface GameState {
  currentPlayer: number;
  round: number;
  wind: 'east' | 'south' | 'west' | 'north';
  players: PlayerHand[];
  discardPile: MahjongTile[];
  wall: MahjongTile[];
}

export interface PlayerHand {
  playerId: string;
  tiles: MahjongTile[];
  melds: MahjongTile[][];
  position: 'east' | 'south' | 'west' | 'north';
}
