import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Rectangle, XAxis, YAxis } from "recharts";
import { fetchConsumerPriceIndex, type CpiCategoryData } from "~/api/kosis-api";
import { Badge } from "~/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "~/components/ui/chart";
import { Skeleton } from "~/components/ui/skeleton";
import { getCategories } from "~/db/services/category";
import { getExpenses } from "~/db/services/expense";
import { BUDGET_LEVEL_COLOR } from "~/utils/budget-alert";
import { formatCurrency } from "~/utils/currency";
import { resolveKosisCode } from "~/utils/cpi-category-mapping";

const won = (v: number) =>
  formatCurrency(v, "KRW", { maximumFractionDigits: 0 });
const compact = (v: number) =>
  formatCurrency(v, "KRW", { notation: "compact", maximumFractionDigits: 1 });

// 대시보드 다른 그래프와 같은 테마 색 사용 (예산 사용 그래프의 주의·초과 색과 동일)
const chartConfig = {
  lastMonth: { label: "지난달 지출", color: "var(--chart-2)" },
  inflationPart: { label: "물가 상승분", color: BUDGET_LEVEL_COLOR.warning },
  overspendingPart: { label: "과소비", color: BUDGET_LEVEL_COLOR.danger },
} satisfies ChartConfig;

// 쌓인 막대 전체가 다른 그래프(radius 4)처럼 보이도록 맨 위 조각은 위쪽, 맨 아래 조각은 아래쪽 모서리를 둥글게
const STACK_ORDER = ["lastMonth", "inflationPart", "overspendingPart"] as const;
const R = 4;
const roundedStack =
  (key: (typeof STACK_ORDER)[number]) =>
  (props: any) => {
    if (!props.height) return <g />;
    const row = props.payload as Record<string, number>;
    const i = STACK_ORDER.indexOf(key);
    const isTop = STACK_ORDER.slice(i + 1).every((k) => !row[k]);
    const isBottom = STACK_ORDER.slice(0, i).every((k) => !row[k]);
    const radius: [number, number, number, number] = [
      isTop ? R : 0,
      isTop ? R : 0,
      isBottom ? R : 0,
      isBottom ? R : 0,
    ];
    // 조각 경계가 틈처럼 보이지 않도록 위에 조각이 있으면 위로 1px 늘려 겹친다
    return isTop ? (
      <Rectangle {...props} radius={radius} />
    ) : (
      <Rectangle {...props} y={props.y - 1} height={props.height + 1} radius={radius} />
    );
  };

interface ChartRow {
  category: string;
  cpiName: string;
  cpiRate: number;
  lastMonth: number;
  inflationPart: number;
  overspendingPart: number;
  thisMonthTotal: number;
}

export function CpiComparisonChart({ selectedDate }: { selectedDate?: Date }) {
  const [chartData, setChartData] = useState<ChartRow[]>([]);
  const [periodLabel, setPeriodLabel] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  const targetDate = selectedDate ?? new Date();
  const year = targetDate.getFullYear();
  const month = targetDate.getMonth();
  const monthKey = `${year}-${month}`;

  useEffect(() => {
    const loadComparisonData = async () => {
      setLoading(true);
      try {
        const thisStart = new Date(year, month, 1, 0, 0, 0, 0).toISOString();
        const thisEnd = new Date(year, month + 1, 0, 23, 59, 59, 999).toISOString();
        const lastStart = new Date(year, month - 1, 1, 0, 0, 0, 0).toISOString();
        const lastEnd = new Date(year, month, 0, 23, 59, 59, 999).toISOString();

        const [cpiList, categories, thisExpenses, lastExpenses] = await Promise.all([
          fetchConsumerPriceIndex(),
          getCategories(),
          getExpenses(thisStart, thisEnd),
          getExpenses(lastStart, lastEnd),
        ]);

        if (cpiList.length > 0) {
          const p = cpiList[0].latestPeriod;
          setPeriodLabel(`${p.slice(0, 4)}.${p.slice(4)}`);
        }

        const cpiMap = new Map<string, CpiCategoryData>();
        cpiList.forEach((item) => cpiMap.set(item.categoryCode, item));

        const catMap = new Map<string, string>();
        categories.forEach((c: any) => {
          const id = c.id ?? c._id;
          const label = c.title || c.name || c.label;
          if (id !== undefined && label) {
            catMap.set(String(id), label);
          }
        });

        const extractCategoryName = (expense: any): string => {
          if (expense.category && typeof expense.category === "object") {
            return expense.category.title || expense.category.name || "미분류";
          }
          if (typeof expense.category === "string") {
            return catMap.get(expense.category) || expense.category;
          }
          if (expense.categoryId !== undefined) {
            return catMap.get(String(expense.categoryId)) || "미분류";
          }
          return "미분류";
        };

        const thisSumByCat = new Map<string, number>();
        const lastSumByCat = new Map<string, number>();

        thisExpenses.forEach((e: any) => {
          const catName = extractCategoryName(e);
          thisSumByCat.set(catName, (thisSumByCat.get(catName) || 0) + e.amount / 100);
        });

        lastExpenses.forEach((e: any) => {
          const catName = extractCategoryName(e);
          lastSumByCat.set(catName, (lastSumByCat.get(catName) || 0) + e.amount / 100);
        });

        const allCatNames = Array.from(new Set([...thisSumByCat.keys(), ...lastSumByCat.keys()]));
        const baseYearDiff = Math.max(year - 2020, 1);

        const rows: ChartRow[] = allCatNames.map((catName) => {
          const lastVal = Math.round(lastSumByCat.get(catName) || 0);
          const thisVal = Math.round(thisSumByCat.get(catName) || 0);
          const kosisCode = resolveKosisCode(catName);
          const cpiInfo = cpiMap.get(kosisCode) || cpiMap.get("0");

          const rawIndex = Number((cpiInfo as any)?.latestIndex ?? (cpiInfo as any)?.index ?? 0);
          const annualizedCpi =
            rawIndex > 100
              ? Number(((rawIndex - 100) / baseYearDiff).toFixed(2))
              : 0;

          const rate = Math.max(cpiInfo?.yoyRate ?? 0, annualizedCpi);

          const actualIncrease = Math.max(thisVal - lastVal, 0);
          const rawInflationCost = lastVal > 0 && rate > 0 ? Math.round(lastVal * (rate / 100)) : 0;
          const inflationCost = Math.min(rawInflationCost, actualIncrease);
          const overspend = Math.max(actualIncrease - inflationCost, 0);

          return {
            category: catName,
            cpiName: cpiInfo?.categoryName || "총지수",
            cpiRate: rate,
            lastMonth: lastVal,
            inflationPart: inflationCost,
            overspendingPart: overspend,
            thisMonthTotal: thisVal,
          };
        });

        const topRows = rows
          .sort((a, b) => b.thisMonthTotal + b.lastMonth - (a.thisMonthTotal + a.lastMonth))
          .slice(0, 7);

        setChartData(topRows);
      } catch (err) {
        console.error("물가 비교 차트 데이터 생성 실패:", err);
      } finally {
        setLoading(false);
      }
    };

    loadComparisonData();
  }, [monthKey]);

  const worstCategory =
    [...chartData]
      .filter((d) => d.lastMonth > 0 && d.overspendingPart > 0)
      .sort((a, b) => b.overspendingPart - a.overspendingPart)[0] ||
    [...chartData]
      .filter((d) => d.overspendingPart > 0)
      .sort((a, b) => b.overspendingPart - a.overspendingPart)[0];

  return (
    <Card>
      <CardHeader className="flex gap-2 sm:items-center border-b py-5 sm:flex-row px-4 sm:px-5">
        <div className="grid flex-1 gap-1 text-left">
          <CardTitle>물가 대비 지출 분석</CardTitle>
          <CardDescription>
            지난달 지출에 물가 상승률을 반영한 적정선과 이번 달 지출을 비교해요
          </CardDescription>
        </div>
        {periodLabel && (
          <Badge variant="secondary" className="self-start sm:self-center">
            {periodLabel} 물가 기준
          </Badge>
        )}
      </CardHeader>

      <CardContent className="pt-6 px-4 sm:px-5 space-y-4">
        {loading ? (
          <Skeleton className="h-64" />
        ) : chartData.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted-foreground">
            비교할 지출이 없어요. 지출을 등록하면 물가 대비 분석이 표시돼요.
          </p>
        ) : (
          <>
            <div
              className={
                worstCategory
                  ? "rounded-lg border border-destructive/20 bg-destructive/10 p-3 text-sm font-medium text-destructive dark:text-red-400"
                  : "rounded-lg border border-green-600/20 bg-green-600/10 p-3 text-sm font-medium text-green-700 dark:text-green-400"
              }
            >
              {worstCategory ? (
                <>
                  🚨 <strong>[{worstCategory.category}]</strong> 항목에서 물가
                  상승분({won(worstCategory.inflationPart)})을 빼고도{" "}
                  <strong>{won(worstCategory.overspendingPart)}을 더 썼어요.</strong>{" "}
                  이번 주는 이 항목 지출을 줄여보세요!
                </>
              ) : (
                <>✅ 모든 항목이 물가 상승률 안에서 지출되고 있어요!</>
              )}
            </div>
            <ChartContainer config={chartConfig} className="aspect-auto h-[280px] w-full">
              <BarChart data={chartData} margin={{ top: 8, left: 0, right: 8 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="category"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  interval={0}
                  fontSize={12}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={56}
                  fontSize={11}
                  tickFormatter={compact}
                />
                <ChartTooltip
                  cursor={false}
                  content={
                    <ChartTooltipContent
                      labelFormatter={(label) => {
                        const item = chartData.find((d) => d.category === label);
                        return item
                          ? `${label} · ${item.cpiName} +${item.cpiRate}%`
                          : String(label);
                      }}
                      formatter={(value, name) => (
                        <span className="flex w-full justify-between gap-3">
                          <span className="text-muted-foreground">
                            {chartConfig[name as keyof typeof chartConfig]?.label}
                          </span>
                          <b>{won(Number(value))}</b>
                        </span>
                      )}
                    />
                  }
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar
                  dataKey="lastMonth"
                  stackId="a"
                  fill="var(--color-lastMonth)"
                  maxBarSize={64}
                  shape={roundedStack("lastMonth")}
                />
                <Bar
                  dataKey="inflationPart"
                  stackId="a"
                  fill="var(--color-inflationPart)"
                  maxBarSize={64}
                  shape={roundedStack("inflationPart")}
                />
                <Bar
                  dataKey="overspendingPart"
                  stackId="a"
                  fill="var(--color-overspendingPart)"
                  maxBarSize={64}
                  shape={roundedStack("overspendingPart")}
                />
              </BarChart>
            </ChartContainer>
            <p className="text-xs text-muted-foreground border-t pt-4">
              출처: 통계청 KOSIS 소비자물가지수. 이번 달 지출이 많은 상위 7개
              카테고리를 보여줘요.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
