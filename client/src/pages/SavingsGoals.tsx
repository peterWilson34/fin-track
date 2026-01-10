import { useSavingsGoals, useCreateSavingsGoal, useUpdateSavingsGoal } from "@/hooks/use-finance";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Plus, Target, CheckCircle2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const goalSchema = z.object({
  name: z.string().min(1, "Name is required"),
  targetAmount: z.coerce.number().positive(),
  currentAmount: z.coerce.number().min(0).default(0),
});

type GoalFormValues = z.infer<typeof goalSchema>;

export default function SavingsGoals() {
  const { data: goals, isLoading } = useSavingsGoals();
  const [isAddOpen, setIsAddOpen] = useState(false);

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold font-display">Savings Goals</h1>
          <p className="text-muted-foreground mt-1">Track your progress towards your dreams.</p>
        </div>
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="shadow-lg shadow-primary/20">
              <Plus className="mr-2 h-4 w-4" /> New Goal
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Savings Goal</DialogTitle>
            </DialogHeader>
            <CreateGoalForm onSuccess={() => setIsAddOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals?.map((goal) => (
          <GoalCard key={goal.id} goal={goal} />
        ))}
        {goals?.length === 0 && (
          <div className="col-span-full text-center py-12 bg-muted/30 rounded-2xl border-2 border-dashed border-muted">
            <Target className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <h3 className="text-lg font-medium">No Goals Yet</h3>
            <p className="text-muted-foreground mb-4">Start saving for something special today.</p>
            <Button variant="outline" onClick={() => setIsAddOpen(true)}>Create your first goal</Button>
          </div>
        )}
      </div>
    </div>
  );
}

function GoalCard({ goal }: { goal: any }) {
  const { mutate: updateGoal } = useUpdateSavingsGoal();
  const [addAmount, setAddAmount] = useState("");
  const percentage = Math.min((Number(goal.currentAmount) / Number(goal.targetAmount)) * 100, 100);
  const isComplete = percentage >= 100;

  const handleAddSavings = () => {
    if (!addAmount) return;
    const newAmount = Number(goal.currentAmount) + Number(addAmount);
    updateGoal({ id: goal.id, currentAmount: String(newAmount) });
    setAddAmount("");
  };

  return (
    <Card className={`transition-all hover:shadow-lg ${isComplete ? 'border-emerald-500/50 bg-emerald-50/10' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <CardTitle className="text-xl">{goal.name}</CardTitle>
          {isComplete && <CheckCircle2 className="text-emerald-500 w-6 h-6" />}
        </div>
        <p className="text-sm text-muted-foreground">
          ${Number(goal.currentAmount).toFixed(0)} of ${Number(goal.targetAmount).toFixed(0)}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <Progress value={percentage} className="h-3" />
        <div className="flex gap-2">
          <Input 
            type="number" 
            placeholder="Amount to add..." 
            value={addAmount}
            onChange={(e) => setAddAmount(e.target.value)}
            className="h-9"
          />
          <Button size="sm" onClick={handleAddSavings} disabled={!addAmount}>Save</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function CreateGoalForm({ onSuccess }: { onSuccess: () => void }) {
  const { mutate, isPending } = useCreateSavingsGoal();
  const form = useForm<GoalFormValues>({
    resolver: zodResolver(goalSchema),
    defaultValues: { name: "", targetAmount: 0, currentAmount: 0 },
  });

  const onSubmit = (data: GoalFormValues) => {
    mutate({
      ...data,
      targetAmount: String(data.targetAmount),
      currentAmount: String(data.currentAmount)
    }, { onSuccess });
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label>Goal Name</Label>
        <Input placeholder="e.g. New Car" {...form.register("name")} />
        {form.formState.errors.name && <p className="text-red-500 text-xs">{form.formState.errors.name.message}</p>}
      </div>
      <div className="space-y-2">
        <Label>Target Amount ($)</Label>
        <Input type="number" {...form.register("targetAmount")} />
      </div>
      <div className="space-y-2">
        <Label>Initial Savings ($)</Label>
        <Input type="number" {...form.register("currentAmount")} />
      </div>
      <Button className="w-full" disabled={isPending}>Create Goal</Button>
    </form>
  );
}
