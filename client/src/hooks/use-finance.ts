import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

// Types derived from schema
type Category = z.infer<typeof api.categories.list.responses[200]>[0];
type Transaction = z.infer<typeof api.transactions.list.responses[200]>[0];
type SavingsGoal = z.infer<typeof api.savingsGoals.list.responses[200]>[0];

// Input Types
type CreateTransactionInput = z.infer<typeof api.transactions.create.input>;
type CreateCategoryInput = z.infer<typeof api.categories.create.input>;
type CreateSavingsGoalInput = z.infer<typeof api.savingsGoals.create.input>;
type UpdateSavingsGoalInput = z.infer<typeof api.savingsGoals.update.input>;

// === CATEGORIES ===
export function useCategories() {
  return useQuery({
    queryKey: [api.categories.list.path],
    queryFn: async () => {
      const res = await fetch(api.categories.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch categories");
      return api.categories.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateCategoryInput) => {
      const res = await fetch(api.categories.create.path, {
        method: api.categories.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create category");
      return api.categories.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.categories.list.path] }),
  });
}

// === TRANSACTIONS ===
export function useTransactions(filters?: { month?: string; type?: 'income' | 'expense' }) {
  return useQuery({
    queryKey: [api.transactions.list.path, filters],
    queryFn: async () => {
      const url = filters 
        ? buildUrl(api.transactions.list.path) + '?' + new URLSearchParams(filters as Record<string, string>).toString()
        : api.transactions.list.path;
        
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch transactions");
      return api.transactions.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateTransactionInput) => {
      // Coerce amount to string if needed, depending on how form sends it, but schema expects numeric string
      const payload = { ...data, amount: String(data.amount) };
      const res = await fetch(api.transactions.create.path, {
        method: api.transactions.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create transaction");
      return api.transactions.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.transactions.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.savingsGoals.list.path] }); // Savings might depend on logic
    },
  });
}

export function useDeleteTransaction() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.transactions.delete.path, { id });
      const res = await fetch(url, {
        method: api.transactions.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete transaction");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.transactions.list.path] }),
  });
}

// === SAVINGS GOALS ===
export function useSavingsGoals() {
  return useQuery({
    queryKey: [api.savingsGoals.list.path],
    queryFn: async () => {
      const res = await fetch(api.savingsGoals.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch savings goals");
      return api.savingsGoals.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateSavingsGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateSavingsGoalInput) => {
      const payload = { 
        ...data, 
        targetAmount: String(data.targetAmount),
        currentAmount: String(data.currentAmount) 
      };
      const res = await fetch(api.savingsGoals.create.path, {
        method: api.savingsGoals.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create savings goal");
      return api.savingsGoals.create.responses[201].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.savingsGoals.list.path] }),
  });
}

export function useUpdateSavingsGoal() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & UpdateSavingsGoalInput) => {
      const url = buildUrl(api.savingsGoals.update.path, { id });
      const res = await fetch(url, {
        method: api.savingsGoals.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to update savings goal");
      return api.savingsGoals.update.responses[200].parse(await res.json());
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.savingsGoals.list.path] }),
  });
}
