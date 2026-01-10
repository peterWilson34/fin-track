import { useCategories, useCreateCategory } from "@/hooks/use-finance";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

const categorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  type: z.enum(["income", "expense"]),
  color: z.string().regex(/^#/, "Must be a hex color"),
});

export default function Settings() {
  const { data: categories } = useCategories();
  const { mutate: createCategory, isPending } = useCreateCategory();

  const form = useForm<z.infer<typeof categorySchema>>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      type: "expense",
      color: "#000000",
    },
  });

  const onSubmit = (data: z.infer<typeof categorySchema>) => {
    createCategory(data, {
      onSuccess: () => form.reset(),
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-display">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your preferences and categories.</p>
      </div>

      <Tabs defaultValue="categories" className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="account">Account</TabsTrigger>
        </TabsList>
        
        <TabsContent value="categories" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Add New Category</CardTitle>
              <CardDescription>Create custom categories for your transactions.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)} className="flex gap-4 items-end">
                <div className="grid gap-2 flex-1">
                  <Label>Name</Label>
                  <Input placeholder="e.g. Subscriptions" {...form.register("name")} />
                </div>
                <div className="grid gap-2 w-[140px]">
                  <Label>Type</Label>
                  <Select 
                    defaultValue="expense" 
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
                <div className="grid gap-2 w-[80px]">
                  <Label>Color</Label>
                  <Input type="color" className="h-10 px-1" {...form.register("color")} />
                </div>
                <Button disabled={isPending}>Add</Button>
              </form>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <CategoryList title="Income Categories" categories={categories?.filter(c => c.type === 'income')} />
            <CategoryList title="Expense Categories" categories={categories?.filter(c => c.type === 'expense')} />
          </div>
        </TabsContent>

        <TabsContent value="account">
          <Card>
            <CardHeader>
              <CardTitle>Profile Settings</CardTitle>
              <CardDescription>Manage your account information.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm">Account management is handled via the Replit Auth integration.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function CategoryList({ title, categories }: { title: string, categories?: any[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2">
          {categories?.map(cat => (
            <Badge 
              key={cat.id} 
              variant="outline" 
              className="pl-2 pr-3 py-1 text-sm font-normal gap-2"
              style={{ borderColor: cat.color }}
            >
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
              {cat.name}
            </Badge>
          ))}
          {categories?.length === 0 && <span className="text-muted-foreground text-sm">No categories.</span>}
        </div>
      </CardContent>
    </Card>
  );
}
