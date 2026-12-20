import { formatISO, startOfMonth } from "date-fns";
import { nanoid } from "nanoid";
import { getDB } from "..";
import type { BudgetCreate, BudgetUpdate } from "../types";

export const createBudget = async (data: BudgetCreate) => {
  const db = await getDB();
  const month = startOfMonth(data.month);

  // 같은 달 예산은 하나만 둔다. 저장 형식(UTC/로컬 시간)이 달라도 같은 달이면 막는다.
  const existing = await db.getAll("budgets");
  if (
    existing.some(
      (b) => startOfMonth(new Date(b.month)).getTime() === month.getTime()
    )
  ) {
    throw new Error("이미 이 달의 예산이 있어요. 기존 예산을 수정해 주세요.");
  }

  return db.add("budgets", {
    ...data,
    month: formatISO(month),
    _id: nanoid(),
  });
};

export const getBudgets = async (start?: string, end?: string) => {
  const db = await getDB();

  // Create the date range if start and end are provided
  const range =
    start && end
      ? IDBKeyRange.bound(start, end, false, false)
      : start
      ? IDBKeyRange.lowerBound(start, false)
      : end
      ? IDBKeyRange.upperBound(end, false)
      : null;

  let budgets;

  if (range) {
    budgets = await db.getAllFromIndex("budgets", "monthIndex", range);
  } else {
    budgets = await db.getAll("budgets");
  }

  // Sort by date in descending order (newest first)
  budgets.sort(
    (a, b) => new Date(b.month).getTime() - new Date(a.month).getTime()
  );

  return budgets;
};

export const getBudgetById = async (id: string) => {
  const db = await getDB();
  return db.get("budgets", id);
};

export const updateBudget = async (id: string, updates: BudgetUpdate) => {
  const db = await getDB();

  const entity = await db.get("budgets", id);

  if (!entity) return null;

  const updated = { ...entity, ...updates };

  await db.put("budgets", updated);

  return updated;
};

export const deleteBudget = async (id: string) => {
  const db = await getDB();
  await db.delete("budgets", id);
};
