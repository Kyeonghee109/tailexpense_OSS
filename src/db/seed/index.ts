import {
  formatISO,
  setDate,
  setMonth,
  setYear,
  startOfMonth,
  subMonths,
} from "date-fns";
import { nanoid } from "nanoid";
import type { IBudget } from "~/types/budget";
import type { ICategory } from "~/types/category";
import type { IExpense } from "~/types/expense";
import { getDB } from "..";
import { budgets, categories, expenses } from "./data";

// 예시 지출 제목 → 예시 카테고리 이름
const TITLE_CATEGORY: Record<string, string> = {
  "헬스장 회원권": "운동·헬스",
  "버스 요금": "교통",
  "기부금": "기부",
  "옷 쇼핑": "의류",
  "공연 티켓": "여가·문화",
  "외식": "외식",
  "전기 요금": "전기 요금",
  "주유": "교통",
  "선물 구입": "선물",
  "장보기": "식비·마트",
  "보험료": "보험",
  "인터넷 요금": "인터넷",
  "병원비": "병원·의료",
  "영화 티켓": "여가·문화",
  "적금 납입": "저축",
  "주식 매수": "투자",
  "학원비": "교육",
  "도서 구입": "도서",
};

// 원본 예시 금액은 달러 기준이라 원화에 맞게 키운다 (DB는 금액 × 100 저장)
// 지출: 한 건 수천~수만 원, 한 달 약 100만 원 / 예산: 한 달 약 110~140만 원
const toExpenseAmount = (amount: number) =>
  Math.round((amount * 4) / 10000) * 10000; // ×4, 100원 단위
const toBudgetAmount = (amount: number) =>
  Math.round((amount * 270) / 1000000) * 1000000; // ×270, 1만 원 단위

export const seedData = async () => {
  const db = await getDB();

  // 다시 넣을 때 데이터가 쌓이거나 같은 달 예산이 겹쳐 실패하지 않도록 기존 데이터를 비운다
  const tx = db.transaction(
    ["expenses", "categories", "budgets", "recurring_expenses"],
    "readwrite"
  );
  await Promise.all([
    tx.objectStore("expenses").clear(),
    tx.objectStore("categories").clear(),
    tx.objectStore("budgets").clear(),
    tx.objectStore("recurring_expenses").clear(),
    tx.done,
  ]);

  const categoriesData: ICategory[] = categories.map((item) => ({
    ...item,
    _id: nanoid(),
  }));

  for (const category of categoriesData) {
    await db.put("categories", category);
  }

  const findCategoryId = (name?: string) =>
    categoriesData.find((c) => c.name === name)?._id ??
    categoriesData[Math.floor(Math.random() * categoriesData.length)]._id;

  // 지난달과 이번 달 비교 기능(물가 대비 과소비 차트 등)을 볼 수 있도록 절반은 지난달로 넣는다
  const now = new Date();
  const expenseData: IExpense[] = expenses.map((item, index) => {
    const thisMonth = setYear(setMonth(item.date, now.getMonth()), now.getFullYear());
    // 이번 달 지출이 오늘 이후 날짜가 되면 1일~오늘 사이로 옮겨, 아직 오지 않은 날의 지출이 없게 한다
    const day = thisMonth.getDate();
    const capped =
      day > now.getDate() ? setDate(thisMonth, ((day - 1) % now.getDate()) + 1) : thisMonth;
    const date = index % 2 === 0 ? capped : subMonths(thisMonth, 1);
    return {
      ...item,
      amount: toExpenseAmount(item.amount),
      _id: nanoid(),
      date: (date > now ? now : date).toISOString(),
      category: findCategoryId(TITLE_CATEGORY[item.title]),
    };
  });

  for (const expense of expenseData) {
    await db.put("expenses", expense);
  }

  // 여러 해의 예산을 올해로 옮기면 같은 달이 겹치므로(monthIndex는 unique) 달마다 하나만 남긴다
  const budgetsData: IBudget[] = budgets
    .map((item) => ({
      ...item,
      amount: toBudgetAmount(item.amount),
      // 화면에서 추가한 예산과 같은 형식(로컬 시간 ISO)으로 저장해 같은 달 중복을 막는다
      month: formatISO(
        startOfMonth(setYear(item.month, new Date().getFullYear()))
      ),
      _id: nanoid(),
    }))
    .filter(
      (item, index, list) =>
        list.findIndex((b) => b.month === item.month) === index
    );

  // 이미 예산이 있는 달은 건너뛴다 (두 번 눌러도 monthIndex 중복 오류가 나지 않게)
  const existingBudgets = await db.getAll("budgets");
  const hasBudget = (month: string) =>
    existingBudgets.some(
      (b) =>
        startOfMonth(new Date(b.month)).getTime() ===
        startOfMonth(new Date(month)).getTime()
    );

  for (const budget of budgetsData) {
    if (hasBudget(budget.month)) continue;
    await db.put("budgets", budget);
  }
};
