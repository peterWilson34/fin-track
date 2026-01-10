import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Replit Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // Helper to get user ID from request (set by Replit Auth)
  const requireAuth = (req: any, res: any, next: any) => {
    if (req.isAuthenticated()) {
      return next();
    }
    res.status(401).json({ message: "Unauthorized" });
  };

  // Categories
  app.get(api.categories.list.path, requireAuth, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const categories = await storage.getCategories(userId);
    res.json(categories);
  });

  app.post(api.categories.create.path, requireAuth, async (req: any, res) => {
    const userId = req.user.claims.sub;
    try {
      const input = api.categories.create.input.parse(req.body);
      const category = await storage.createCategory({ ...input, userId });
      res.status(201).json(category);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err);
      else throw err;
    }
  });

  // Transactions
  app.get(api.transactions.list.path, requireAuth, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const filter = req.query;
    const transactions = await storage.getTransactions(userId, filter as any);
    res.json(transactions);
  });

  app.post(api.transactions.create.path, requireAuth, async (req: any, res) => {
    const userId = req.user.claims.sub;
    try {
      // Coerce numeric strings to numbers if needed, though Zod schema expects strings for 'numeric' type usually?
      // Drizzle 'numeric' is string in JS. Input schema uses createInsertSchema which follows Drizzle.
      // However, the JSON payload might have numbers. createInsertSchema expects strings for numeric/decimal.
      // Let's ensure date is a Date object.
      const rawInput = req.body;
      if (rawInput.date) rawInput.date = new Date(rawInput.date);
      
      const input = api.transactions.create.input.parse(rawInput);
      const transaction = await storage.createTransaction({ ...input, userId });
      res.status(201).json(transaction);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err);
      else throw err;
    }
  });

  app.delete(api.transactions.delete.path, requireAuth, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const id = parseInt(req.params.id);
    await storage.deleteTransaction(id, userId);
    res.status(200).send();
  });

  // Savings Goals
  app.get(api.savingsGoals.list.path, requireAuth, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const goals = await storage.getSavingsGoals(userId);
    res.json(goals);
  });

  app.post(api.savingsGoals.create.path, requireAuth, async (req: any, res) => {
    const userId = req.user.claims.sub;
    try {
      const input = api.savingsGoals.create.input.parse(req.body);
      const goal = await storage.createSavingsGoal({ ...input, userId });
      res.status(201).json(goal);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err);
      else throw err;
    }
  });

  app.patch(api.savingsGoals.update.path, requireAuth, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const id = parseInt(req.params.id);
    try {
      const input = api.savingsGoals.update.input.parse(req.body);
      const goal = await storage.updateSavingsGoal(id, input, userId);
      if (!goal) return res.status(404).json({ message: "Goal not found" });
      res.json(goal);
    } catch (err) {
      if (err instanceof z.ZodError) res.status(400).json(err);
      else throw err;
    }
  });

  // Seeding
  if ((await storage.getCategories("seed_check")).length === 0) {
      // Basic seeding isn't really possible without a valid user ID since tables require userId.
      // We'll skip auto-seeding for now as we need a logged-in user to own the data.
      // Or we could create a demo user? No, simpler to just let user create data.
      console.log("Database ready. Log in to create data.");
  }

  return httpServer;
}
