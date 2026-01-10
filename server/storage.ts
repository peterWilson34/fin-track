import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";
import {
  categories, transactions, savingsGoals,
  type Category, type InsertCategory,
  type Transaction, type InsertTransaction,
  type SavingsGoal, type InsertSavingsGoal
} from "@shared/schema";

export interface IStorage {
  // Categories
  getCategories(userId: string): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;

  // Transactions
  getTransactions(userId: string, filter?: { month?: string, type?: 'income' | 'expense' }): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  deleteTransaction(id: number, userId: string): Promise<void>;

  // Savings Goals
  getSavingsGoals(userId: string): Promise<SavingsGoal[]>;
  createSavingsGoal(goal: InsertSavingsGoal): Promise<SavingsGoal>;
  updateSavingsGoal(id: number, updates: Partial<InsertSavingsGoal>, userId: string): Promise<SavingsGoal | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getCategories(userId: string): Promise<Category[]> {
    return await db.select().from(categories).where(eq(categories.userId, userId));
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  async getTransactions(userId: string, filter?: { month?: string, type?: 'income' | 'expense' }): Promise<Transaction[]> {
    let conditions = eq(transactions.userId, userId);

    if (filter?.type) {
      conditions = and(conditions, eq(transactions.type, filter.type))!;
    }
    
    // Month filtering would typically require more complex SQL or date range logic
    // For simplicity, we fetch all and filter in app or add range query if needed
    // But let's try to add a basic date filter if month is provided YYYY-MM
    if (filter?.month) {
       const start = new Date(`${filter.month}-01`);
       const end = new Date(start);
       end.setMonth(end.getMonth() + 1);
       conditions = and(conditions, sql`${transactions.date} >= ${start} AND ${transactions.date} < ${end}`)!;
    }

    return await db.select()
      .from(transactions)
      .where(conditions)
      .orderBy(desc(transactions.date));
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTransaction] = await db.insert(transactions).values(transaction).returning();
    return newTransaction;
  }

  async deleteTransaction(id: number, userId: string): Promise<void> {
    await db.delete(transactions).where(and(eq(transactions.id, id), eq(transactions.userId, userId)));
  }

  async getSavingsGoals(userId: string): Promise<SavingsGoal[]> {
    return await db.select().from(savingsGoals).where(eq(savingsGoals.userId, userId));
  }

  async createSavingsGoal(goal: InsertSavingsGoal): Promise<SavingsGoal> {
    const [newGoal] = await db.insert(savingsGoals).values(goal).returning();
    return newGoal;
  }

  async updateSavingsGoal(id: number, updates: Partial<InsertSavingsGoal>, userId: string): Promise<SavingsGoal | undefined> {
    const [updatedGoal] = await db.update(savingsGoals)
      .set(updates)
      .where(and(eq(savingsGoals.id, id), eq(savingsGoals.userId, userId)))
      .returning();
    return updatedGoal;
  }
}

export const storage = new DatabaseStorage();
