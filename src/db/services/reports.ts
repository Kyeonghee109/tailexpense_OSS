import {
  endOfMonth,
  endOfYear,
  format,
  parseISO,
  startOfMonth,
  startOfYear,
  subMonths,
} from "date-fns";
import { getDB } from "../index";

// 지출 날짜는 toISOString(UTC "Z")으로 저장되므로 조회 범위도 같은 형식이어야 한다
const utc = (date: Date) => date.toISOString();

const getBudgetsBetween = async (start: Date, end: Date) => {
  const db = await getDB();
  const all = await db.getAll("budgets");
  return all.filter((item) => {
    const time = new Date(item.month).getTime();
    return time >= start.getTime() && time <= end.getTime();
  });
};

export const getStats = async (date: string) => {
  const db = await getDB();

  const currentMonth = startOfMonth(date);
  const prevMonth = subMonths(currentMonth, 1);

  // Budgets ----------------------------------------------------------------------
  // 예산 month는 저장 경로에 따라 "+09:00"/"Z" 형식이 섞여 있어 문자열 범위 조회가 어긋난다.
  // 예산은 개수가 적으니 전부 읽고 실제 시각으로 비교한다.
  const budgets = await getBudgetsBetween(prevMonth, endOfMonth(currentMonth));

  const budget = budgets.find(
    (item) => currentMonth.getTime() === new Date(item.month).getTime()
  );
  const prevBudget = budgets.find(
    (item) => prevMonth.getTime() === new Date(item.month).getTime()
  );

  const budgetIncrease =
    budget && prevBudget && prevBudget.amount !== 0
      ? ((budget.amount - prevBudget.amount) / prevBudget.amount) * 100
      : 0;

  // Expenses ----------------------------------------------------------------------
  const expenses = await db.getAllFromIndex(
    "expenses",
    "dateIndex",
    IDBKeyRange.bound(
      utc(currentMonth),
      utc(endOfMonth(currentMonth)),
      false,
      false
    )
  );
  const prevExpenses = await db.getAllFromIndex(
    "expenses",
    "dateIndex",
    IDBKeyRange.bound(
      utc(startOfMonth(prevMonth)),
      utc(endOfMonth(prevMonth)),
      false,
      false
    )
  );

  const totalExpense = (expenses || []).reduce(
    (sum, curr) => sum + curr.amount,
    0
  );
  const totalPrevExpense = (prevExpenses || []).reduce(
    (sum, curr) => sum + curr.amount,
    0
  );

  const expenseIncrease =
    totalPrevExpense !== 0
      ? ((totalExpense - totalPrevExpense) / totalPrevExpense) * 100
      : 0;

  // Balance ----------------------------------------------------------------------
  const balance = budget?.amount ? budget.amount - totalExpense : 0;

  const prevBalance = prevBudget ? prevBudget.amount - totalPrevExpense : 0;
  const balanceIncrease =
    prevBalance !== 0 ? ((balance - prevBalance) / prevBalance) * 100 : 0;

  return {
    budget: budget?.amount ?? 0,
    budgetIncrease,
    expenses: totalExpense,
    expenseIncrease,
    balance,
    balanceIncrease,
  };
};

export const getCategoryStats = async (month: string) => {
  const db = await getDB();
  const currentDate = parseISO(month);

  const expenses = await db.getAllFromIndex(
    "expenses",
    "dateIndex",
    IDBKeyRange.bound(
      utc(startOfMonth(currentDate)),
      utc(endOfMonth(currentDate)),
      false,
      false
    )
  );

  const categories = await db.getAll("categories");

  categories.push({
    name: "미분류",
    color: "#333",
    _id: "uncategorized",
  });

  const categoryExpenses: Record<string, number> = {};

  expenses.forEach((expense) => {
    const { category, amount } = expense;
    if (category) {
      categoryExpenses[category] = (categoryExpenses[category] || 0) + amount;
    } else {
      categoryExpenses["uncategorized"] =
        (categoryExpenses["uncategorized"] || 0) + amount;
    }
  });

  const usage = categories.map((item) => ({
    ...item,
    total: categoryExpenses[item._id] ?? 0,
  }));

  return usage;
};

export const getYearlyStats = async (year: number) => {
  const db = await getDB();

  const yearStart = startOfYear(new Date(`${year}-01-01`));
  const yearEnd = endOfYear(new Date(`${year}-12-31`));

  const budgets = await getBudgetsBetween(yearStart, yearEnd);

  const expenses = await db.getAllFromIndex(
    "expenses",
    "dateIndex",
    IDBKeyRange.bound(utc(yearStart), utc(yearEnd), false, false)
  );

  // Initialize yearly totals and breakdowns
  const monthlyData: Record<string, { budgets: number; expenses: number }> = {};
  let totalBudget = 0;
  let totalExpenses = 0;

  budgets.forEach((budget) => {
    const date = startOfMonth(budget.month).toISOString();
    monthlyData[date] = monthlyData[date] || { budgets: 0, expenses: 0 };
    monthlyData[date].budgets += budget.amount;
    totalBudget += budget.amount;
  });

  expenses.forEach((expense) => {
    const date = startOfMonth(expense.date).toISOString();

    monthlyData[date] = monthlyData[date] || { budgets: 0, expenses: 0 };
    monthlyData[date].expenses += expense.amount;
    totalExpenses += expense.amount;
  });

  return {
    totalBudget,
    totalExpenses,
    monthlyBreakdown: Object.keys(monthlyData)
      .sort()
      .map((date) => ({
      month: format(date, "M월"),
      date,
      budgets: monthlyData[date].budgets,
      expenses: monthlyData[date].expenses,
    })),
  };
};

export const getExpenseStats = async (start: string, end: string) => {
  const db = await getDB();

  const startDate = parseISO(start);
  const endDate = parseISO(end);

  const expenses = await db.getAllFromIndex(
    "expenses",
    "dateIndex",
    IDBKeyRange.bound(
      startDate.toISOString(),
      endDate.toISOString(),
      true,
      true
    )
  );

  const totalAmount = expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );

  return {
    totalAmount,
    expenses,
  };
};
