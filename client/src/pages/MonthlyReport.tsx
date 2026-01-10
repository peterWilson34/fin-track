import { useTransactions } from "@/hooks/use-finance";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { format, subMonths } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function MonthlyReport() {
  // Generate last 12 months for dropdown
  const months = Array.from({ length: 12 }, (_, i) => {
    const d = subMonths(new Date(), i);
    return {
      value: format(d, 'yyyy-MM'),
      label: format(d, 'MMMM yyyy')
    };
  });

  const [selectedMonth, setSelectedMonth] = useState(months[0].value);
  const { data: transactions } = useTransactions({ month: selectedMonth });

  // Process data for charts
  const dailyData = transactions?.reduce((acc, tx) => {
    const day = format(new Date(tx.date), 'dd');
    if (!acc[day]) acc[day] = { day, income: 0, expense: 0 };
    if (tx.type === 'income') acc[day].income += Number(tx.amount);
    else acc[day].expense += Number(tx.amount);
    return acc;
  }, {} as Record<string, { day: string, income: number, expense: number }>);

  const chartData = Object.values(dailyData || {}).sort((a, b) => Number(a.day) - Number(b.day));

  const totalIncome = transactions
    ?.filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0) || 0;

  const totalExpense = transactions
    ?.filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0) || 0;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold font-display">Monthly Report</h1>
        <Select value={selectedMonth} onValueChange={setSelectedMonth}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {months.map(m => (
              <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900">
          <CardHeader>
            <CardTitle className="text-emerald-700 dark:text-emerald-400">Total Income</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-emerald-600 dark:text-emerald-300">${totalIncome.toFixed(2)}</p>
          </CardContent>
        </Card>
        <Card className="bg-rose-50 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900">
          <CardHeader>
            <CardTitle className="text-rose-700 dark:text-rose-400">Total Expense</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-rose-600 dark:text-rose-300">${totalExpense.toFixed(2)}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daily Overview</CardTitle>
        </CardHeader>
        <CardContent className="h-[400px]">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--card)', borderRadius: '8px', border: '1px solid var(--border)' }}
                  formatter={(value: number) => [`$${value.toFixed(2)}`, undefined]}
                />
                <Bar dataKey="income" fill="#10b981" radius={[4, 4, 0, 0]} name="Income" />
                <Bar dataKey="expense" fill="#f43f5e" radius={[4, 4, 0, 0]} name="Expense" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              No transactions recorded for this month.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
