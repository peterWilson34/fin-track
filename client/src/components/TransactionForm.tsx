import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateTransaction, useCategories } from "@/hooks/use-finance";
import { Loader2 } from "lucide-react";
import { DialogFooter } from "@/components/ui/dialog";

const formSchema = z.object({
  description: z.string().min(1, "Description is required"),
  amount: z.coerce.number().positive("Amount must be positive"),
  type: z.enum(["income", "expense"]),
  categoryId: z.coerce.number().min(1, "Category is required"),
  date: z.string(), // We'll parse this to Date object when submitting
});

type FormValues = z.infer<typeof formSchema>;

export function TransactionForm({ onSuccess, type = "expense" }: { onSuccess: () => void, type?: "income" | "expense" }) {
  const { mutate, isPending } = useCreateTransaction();
  const { data: categories } = useCategories();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type,
      date: new Date().toISOString().split('T')[0],
      amount: 0,
      description: "",
    },
  });

  const filteredCategories = categories?.filter(c => c.type === form.watch("type")) || [];

  const onSubmit = (data: FormValues) => {
    mutate({
      ...data,
      date: new Date(data.date), // Convert string date back to Date object
      amount: data.amount.toString(), // API expects string numeric
    }, {
      onSuccess: () => {
        form.reset();
        onSuccess();
      }
    });
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="type">Type</Label>
        <Select 
          value={form.watch("type")} 
          onValueChange={(val: "income" | "expense") => form.setValue("type", val)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="expense">Expense</SelectItem>
            <SelectItem value="income">Income</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Input 
          id="description" 
          placeholder="e.g. Grocery shopping" 
          {...form.register("description")} 
        />
        {form.formState.errors.description && (
          <p className="text-sm text-destructive">{form.formState.errors.description.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="amount">Amount</Label>
          <Input 
            id="amount" 
            type="number" 
            step="0.01" 
            placeholder="0.00" 
            {...form.register("amount")} 
          />
          {form.formState.errors.amount && (
            <p className="text-sm text-destructive">{form.formState.errors.amount.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="date">Date</Label>
          <Input 
            id="date" 
            type="date" 
            {...form.register("date")} 
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="categoryId">Category</Label>
        <Select 
          onValueChange={(val) => form.setValue("categoryId", Number(val))}
        >
          <SelectTrigger>
            <SelectValue placeholder="Select a category" />
          </SelectTrigger>
          <SelectContent>
            {filteredCategories.map((cat) => (
              <SelectItem key={cat.id} value={String(cat.id)}>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                  {cat.name}
                </div>
              </SelectItem>
            ))}
            {filteredCategories.length === 0 && (
              <div className="p-2 text-sm text-muted-foreground text-center">No categories found. Add one in settings.</div>
            )}
          </SelectContent>
        </Select>
        {form.formState.errors.categoryId && (
          <p className="text-sm text-destructive">{form.formState.errors.categoryId.message}</p>
        )}
      </div>

      <DialogFooter className="pt-4">
        <Button type="submit" className="w-full" disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Save Transaction"
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}
