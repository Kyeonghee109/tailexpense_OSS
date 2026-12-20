import { format, isValid, startOfMonth } from "date-fns";
import { nanoid } from "nanoid";
import { mutate } from "swr";
import type { IBudget } from "~/types/budget";
import type { ICategory } from "~/types/category";
import type { IExpense, IRecurringExpense } from "~/types/expense";
import { getDB } from "..";

// 백업 파일 형식 (금액은 DB와 같이 × 100 정수로 저장)
export interface BackupData {
  app: "tailexpense";
  version: 1;
  exportedAt: string;
  categories: ICategory[];
  budgets: IBudget[];
  expenses: IExpense[];
  recurring_expenses: IRecurringExpense[];
}

export interface ImportResult {
  categories: number;
  budgets: number;
  expenses: number;
  recurring_expenses: number;
  // CSV 가져오기에서 이미 있는 지출과 같아 건너뛴 행 수
  skipped: number;
}

// 화면의 모든 SWR 캐시를 다시 불러오게 한다 (가져오기·예시 데이터 후 즉시 반영)
export const refreshAllData = () => mutate(() => true);

export const getAllData = async (): Promise<BackupData> => {
  const db = await getDB();
  const [categories, budgets, expenses, recurring_expenses] = await Promise.all([
    db.getAll("categories"),
    db.getAll("budgets"),
    db.getAll("expenses"),
    db.getAll("recurring_expenses"),
  ]);
  expenses.sort((a, b) => b.date.localeCompare(a.date));
  return {
    app: "tailexpense",
    version: 1,
    exportedAt: new Date().toISOString(),
    categories,
    budgets,
    expenses,
    recurring_expenses,
  };
};

// ---------- 파일 다운로드 ----------

const download = (content: BlobPart, fileName: string, type: string) => {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

const stamp = () => format(new Date(), "yyyyMMdd-HHmm");

const formatAmount = (amount: number) =>
  (amount / 100).toLocaleString("ko-KR", { maximumFractionDigits: 2 });

// ---------- JSON ----------

export const exportJSON = async () => {
  const data = await getAllData();
  download(
    JSON.stringify(data, null, 2),
    `tailexpense-backup-${stamp()}.json`,
    "application/json"
  );
  return data.expenses.length;
};

// ---------- CSV ----------

const CSV_HEADER = ["날짜", "항목", "카테고리", "금액"];

const csvCell = (value: string) =>
  /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

export const exportCSV = async () => {
  const { expenses, categories } = await getAllData();
  const categoryName = new Map(categories.map((c) => [c._id, c.name]));
  const lines = [
    CSV_HEADER.join(","),
    ...expenses.map((e) =>
      [
        format(new Date(e.date), "yyyy-MM-dd HH:mm"),
        e.title ?? "",
        (e.category && categoryName.get(e.category)) || "",
        String(e.amount / 100),
      ]
        .map(csvCell)
        .join(",")
    ),
  ];
  // BOM을 붙여야 엑셀에서 한글이 깨지지 않는다
  download("\uFEFF" + lines.join("\r\n"), `tailexpense-expenses-${stamp()}.csv`, "text/csv;charset=utf-8");
  return expenses.length;
};

const parseCSV = (text: string): string[][] => {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
};

const randomColor = () =>
  "#" + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, "0");

// ---------- PDF (브라우저 인쇄 → PDF로 저장) ----------

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const exportPDF = async () => {
  const { expenses, categories, budgets } = await getAllData();
  const categoryName = new Map(categories.map((c) => [c._id, c.name]));
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  // 월별 지출 합계와 예산
  const months = new Map<string, { spent: number; budget: number }>();
  for (const e of expenses) {
    const key = format(new Date(e.date), "yyyy-MM");
    const m = months.get(key) ?? { spent: 0, budget: 0 };
    m.spent += e.amount;
    months.set(key, m);
  }
  for (const b of budgets) {
    const key = format(new Date(b.month), "yyyy-MM");
    const m = months.get(key) ?? { spent: 0, budget: 0 };
    m.budget += b.amount;
    months.set(key, m);
  }
  const monthRows = [...months.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(
      ([month, m]) =>
        `<tr><td>${month}</td><td class="r">${formatAmount(m.budget)}</td><td class="r">${formatAmount(m.spent)}</td><td class="r">${
          m.budget > 0 ? ((m.spent / m.budget) * 100).toFixed(1) + "%" : "-"
        }</td></tr>`
    )
    .join("");

  const expenseRows = expenses
    .map(
      (e) =>
        `<tr><td>${format(new Date(e.date), "yyyy-MM-dd")}</td><td>${escapeHtml(e.title ?? "")}</td><td>${escapeHtml(
          (e.category && categoryName.get(e.category)) || "미분류"
        )}</td><td class="r">${formatAmount(e.amount)}</td></tr>`
    )
    .join("");

  const html = `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8">
<title>TailExpense 지출 보고서 ${format(new Date(), "yyyy-MM-dd")}</title>
<style>
  body{font-family:-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:#2b211c;margin:32px}
  h1{font-size:22px;margin:0 0 4px} h2{font-size:16px;margin:28px 0 8px}
  .muted{color:#7a6a5e;font-size:12px}
  table{width:100%;border-collapse:collapse;font-size:12px}
  th,td{border-bottom:1px solid #e2ddd3;padding:6px 8px;text-align:left}
  th{background:#f3f1ec} .r{text-align:right}
  @media print{body{margin:12mm}}
</style></head><body>
<h1>TailExpense 지출 보고서</h1>
<div class="muted">생성일 ${format(new Date(), "yyyy-MM-dd HH:mm")} · 지출 ${expenses.length}건 · 총 ${formatAmount(total)}</div>
<h2>월별 예산 대비 지출</h2>
<table><thead><tr><th>월</th><th class="r">예산</th><th class="r">지출</th><th class="r">소진율</th></tr></thead><tbody>${
    monthRows || '<tr><td colspan="4">데이터 없음</td></tr>'
  }</tbody></table>
<h2>지출 내역</h2>
<table><thead><tr><th>날짜</th><th>항목</th><th>카테고리</th><th class="r">금액</th></tr></thead><tbody>${
    expenseRows || '<tr><td colspan="4">데이터 없음</td></tr>'
  }</tbody></table>
</body></html>`;

  // 숨긴 iframe에 보고서를 그린 뒤 인쇄 창을 연다 (대상: 'PDF로 저장')
  const iframe = document.createElement("iframe");
  iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  document.body.appendChild(iframe);
  const doc = iframe.contentDocument!;
  doc.open();
  doc.write(html);
  doc.close();
  await new Promise((r) => setTimeout(r, 300));
  iframe.contentWindow!.focus();
  iframe.contentWindow!.print();
  setTimeout(() => iframe.remove(), 1000);
  return expenses.length;
};

// ---------- 가져오기 ----------

const sameMonth = (a: string, b: string) =>
  startOfMonth(new Date(a)).getTime() === startOfMonth(new Date(b)).getTime();

const importBackup = async (data: BackupData): Promise<ImportResult> => {
  const db = await getDB();
  const result: ImportResult = { categories: 0, budgets: 0, expenses: 0, recurring_expenses: 0, skipped: 0 };

  const existingBudgets = await db.getAll("budgets");
  const tx = db.transaction(["categories", "budgets", "expenses", "recurring_expenses"], "readwrite");

  for (const c of data.categories ?? []) {
    if (!c?._id || !c.name) continue;
    await tx.objectStore("categories").put(c);
    result.categories++;
  }
  for (const b of data.budgets ?? []) {
    if (!b?._id || !b.month) continue;
    // 같은 달 예산이 이미 있으면(monthIndex는 unique) 기존 항목을 덮어쓴다
    const existing = existingBudgets.find((e) => e._id !== b._id && sameMonth(e.month, b.month));
    if (existing) await tx.objectStore("budgets").delete(existing._id);
    await tx.objectStore("budgets").put(b);
    result.budgets++;
  }
  for (const e of data.expenses ?? []) {
    if (!e?._id || typeof e.amount !== "number" || !e.date) continue;
    await tx.objectStore("expenses").put(e);
    result.expenses++;
  }
  for (const r of data.recurring_expenses ?? []) {
    if (!r?._id || !r.nextDate) continue;
    await tx.objectStore("recurring_expenses").put(r);
    result.recurring_expenses++;
  }
  await tx.done;
  return result;
};

const importCSV = async (text: string): Promise<ImportResult> => {
  const rows = parseCSV(text.replace(/^\uFEFF/, ""));
  if (rows.length < 2) throw new Error("CSV에 데이터 행이 없습니다.");

  const header = rows[0].map((h) => h.trim().toLowerCase());
  const col = (...names: string[]) => header.findIndex((h) => names.includes(h));
  const iDate = col("날짜", "date");
  const iTitle = col("항목", "title");
  const iCategory = col("카테고리", "category");
  const iAmount = col("금액", "amount");
  if (iDate < 0 || iAmount < 0) throw new Error("CSV에 '날짜'와 '금액' 열이 필요합니다.");

  const db = await getDB();
  const categories = await db.getAll("categories");
  const byName = new Map(categories.map((c) => [c.name, c._id]));
  const result: ImportResult = { categories: 0, budgets: 0, expenses: 0, recurring_expenses: 0, skipped: 0 };

  // CSV에는 ID가 없어 같은 파일을 다시 가져오면 지출이 중복된다.
  // 날짜(분 단위)·항목·금액·카테고리 이름이 모두 같은 지출이 이미 있으면 건너뛴다.
  const nameById = new Map(categories.map((c) => [c._id, c.name]));
  const expenseKey = (date: Date, title: string, amount: number, categoryName: string) =>
    [format(date, "yyyy-MM-dd HH:mm"), title, amount, categoryName].join("\u0000");
  const existingKeys = new Set(
    (await db.getAll("expenses")).map((e) =>
      expenseKey(
        new Date(e.date),
        (e.title ?? "").trim(),
        e.amount,
        (e.category && nameById.get(e.category)) || ""
      )
    )
  );

  const tx = db.transaction(["categories", "expenses"], "readwrite");
  for (const r of rows.slice(1)) {
    const date = new Date((r[iDate] ?? "").trim().replace(" ", "T"));
    const amount = Number((r[iAmount] ?? "").replace(/[^0-9.-]/g, ""));
    if (!isValid(date) || !Number.isFinite(amount)) continue;

    const title = iTitle >= 0 ? (r[iTitle] ?? "").trim() : "";
    const amountInt = Math.round(amount * 100);
    const name = iCategory >= 0 ? (r[iCategory] ?? "").trim() : "";
    const categoryName = name && name !== "미분류" ? name : "";
    if (existingKeys.has(expenseKey(date, title, amountInt, categoryName))) {
      result.skipped++;
      continue;
    }

    let category: string | null = null;
    if (name && name !== "미분류") {
      category = byName.get(name) ?? null;
      if (!category) {
        category = nanoid();
        await tx.objectStore("categories").put({ _id: category, name, color: randomColor() });
        byName.set(name, category);
        result.categories++;
      }
    }

    await tx.objectStore("expenses").put({
      _id: nanoid(),
      title,
      amount: amountInt,
      category,
      date: date.toISOString(),
    });
    result.expenses++;
  }
  await tx.done;
  return result;
};

export const importFile = async (file: File): Promise<ImportResult> => {
  const text = await file.text();
  const isJSON = file.name.toLowerCase().endsWith(".json") || text.trimStart().startsWith("{");
  let result: ImportResult;
  if (isJSON) {
    let data: BackupData;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error("JSON 파일을 읽을 수 없습니다.");
    }
    if (!data || typeof data !== "object" || !Array.isArray(data.expenses)) {
      throw new Error("TailExpense 백업 파일이 아닙니다.");
    }
    result = await importBackup(data);
  } else {
    result = await importCSV(text);
  }
  await refreshAllData();
  return result;
};
