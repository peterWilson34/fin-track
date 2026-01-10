import { z } from 'zod';
import { insertUserSchema, insertCategorySchema, insertTransactionSchema, insertSavingsGoalSchema, users, categories, transactions, savingsGoals } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/login',
      input: z.object({ username: z.string(), password: z.string() }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: z.object({ message: z.string() }),
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/logout',
      responses: {
        200: z.void(),
      },
    },
    register: {
      method: 'POST' as const,
      path: '/api/register',
      input: z.object({ username: z.string(), password: z.string() }),
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
    user: {
      method: 'GET' as const,
      path: '/api/user',
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: z.void(),
      },
    },
  },
  categories: {
    list: {
      method: 'GET' as const,
      path: '/api/categories',
      responses: {
        200: z.array(z.custom<typeof categories.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/categories',
      input: insertCategorySchema.omit({ userId: true }),
      responses: {
        201: z.custom<typeof categories.$inferSelect>(),
      },
    },
  },
  transactions: {
    list: {
      method: 'GET' as const,
      path: '/api/transactions',
      input: z.object({
        month: z.string().optional(), // 'YYYY-MM'
        type: z.enum(['income', 'expense']).optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof transactions.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/transactions',
      input: insertTransactionSchema.omit({ userId: true }),
      responses: {
        201: z.custom<typeof transactions.$inferSelect>(),
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/transactions/:id',
      responses: {
        200: z.void(),
      },
    },
  },
  savingsGoals: {
    list: {
      method: 'GET' as const,
      path: '/api/savings-goals',
      responses: {
        200: z.array(z.custom<typeof savingsGoals.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/savings-goals',
      input: insertSavingsGoalSchema.omit({ userId: true }),
      responses: {
        201: z.custom<typeof savingsGoals.$inferSelect>(),
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/savings-goals/:id',
      input: insertSavingsGoalSchema.partial(),
      responses: {
        200: z.custom<typeof savingsGoals.$inferSelect>(),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
