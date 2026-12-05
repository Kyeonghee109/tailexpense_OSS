import { format } from "date-fns";
import { toast } from "sonner";
import { getData } from "~/contexts/app/helpers";
import { formatCurrency } from "~/utils/currency";
import { getBudgets } from "~/db/services/budget";
import { getExpenses } from "~/db/services/expense";

export const BUDGET_WARNING_RATE = 80;
export const BUDGET_DANGER_RATE = 100;

export type BudgetLevel = "safe" | "warning" | "danger";

export const getBudgetLevel = (usageRate: number): BudgetLevel => {
  if (usageRate >= BUDGET_DANGER_RATE) return "danger";
  if (usageRate >= BUDGET_WARNING_RATE) return "warning";
  return "safe";
};

export const BUDGET_LEVEL_COLOR: Record<BudgetLevel, string> = {
  safe: "var(--chart-2)",
  warning: "#f59e0b", 
  danger: "var(--destructive)",
};

const getMonthRange = (targetDate: Date) => {
  const start = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
  const end = new Date(
    targetDate.getFullYear(),
    targetDate.getMonth() + 1,
    0,
    23,
    59,
    59,
    999
  );
  return { start: start.toISOString(), end: end.toISOString() };
};

export const checkBudgetThreshold = async (date: Date) => {
  try {
    const { start, end } = getMonthRange(date);
    const [budgets, expenses] = await Promise.all([
      getBudgets(start, end),
      getExpenses(start, end),
    ]);

    const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
    if (totalBudget <= 0) return;

    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
    const usageRate = (totalSpent / totalBudget) * 100;
    const level = getBudgetLevel(usageRate);

    const monthLabel = format(date, "MMMM yyyy");
    const rate = usageRate.toFixed(1);
    if (level === "danger") {
      const overAmount = formatCurrency(
        (totalSpent - totalBudget) / 100,
        getData().currency
      );
      toast.error(
        `Over budget! You've used ${rate}% of your ${monthLabel} budget (${overAmount} over).`,
        { duration: 5000 }
      );
    } else if (level === "warning") {
      toast.warning(
        `Budget warning: you've used ${rate}% of your ${monthLabel} budget.`,
        { duration: 4000 }
      );
    }
  } catch (err) {
    console.error("Failed to check budget threshold:", err);
  }
};
