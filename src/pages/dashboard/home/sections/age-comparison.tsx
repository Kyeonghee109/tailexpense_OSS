import { format } from "date-fns";
import { Users } from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router";
import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts";
import useSWR from "swr";

import {
  ageGroupLabel,
  fetchAgeComparison,
  SPENDING_CATEGORIES,
} from "~/api/kosis-household-api";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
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
import { useAppContext } from "~/contexts/app";
import { useCategoryStats } from "~/db/hooks";
import { paths } from "~/router/config";
import { resolveKosisCode } from "~/utils/cpi-category-mapping";
import { formatCurrency } from "~/utils/currency";

const won = (v: number) =>
  formatCurrency(v, "KRW", { maximumFractionDigits: 0 });
const compact = (v: number) =>
  formatCurrency(v, "KRW", { notation: "compact", maximumFractionDigits: 1 });

const totalConfig = {
  amount: { label: "월 지출 (1인당)", color: "var(--chart-1)" },
} satisfies ChartConfig;

const categoryConfig = {
  me: { label: "나 (이번 달)", color: "var(--chart-2)" },
  mine: { label: "내 연령대", color: "var(--chart-1)" },
  all: { label: "전체 평균", color: "var(--chart-4)" },
} satisfies ChartConfig;

const AgeComparison = () => {
  const { ageGroup, currency, date } = useAppContext();
  const groupName = ageGroupLabel(ageGroup);
  const { data: stats, error, isLoading } = useSWR(
    groupName ? ["kosis-age-comparison", ageGroup] : null,
    () => fetchAgeComparison(ageGroup!),
    { revalidateOnFocus: false, dedupingInterval: 60 * 60 * 1000 }
  );
  const { data: categoryStats } = useCategoryStats(date);

  const myTotal = useMemo(
    () =>
      (categoryStats ?? []).reduce((acc, item) => acc + item.total, 0) / 100,
    [categoryStats]
  );

  // 내 카테고리 지출을 소비지출 12대 분류(index)별로 합산. 연결 안 된 카테고리는 unmapped
  const { mySpendingByIndex, unmapped } = useMemo(() => {
    const byIndex = new Map<number, number>();
    let rest = 0;
    (categoryStats ?? []).forEach((item) => {
      if (!item.total) return;
      const amount = item.total / 100;
      const cpiCode =
        item._id === "uncategorized" ? "0" : resolveKosisCode(item.name);
      const index = SPENDING_CATEGORIES.find((c) => c.cpiCode === cpiCode)?.index;
      if (index) byIndex.set(index, (byIndex.get(index) ?? 0) + amount);
      else rest += amount;
    });
    return { mySpendingByIndex: byIndex, unmapped: rest };
  }, [categoryStats]);

  const group = stats?.group;
  const overall = stats?.overall;

  const totalData = useMemo(() => {
    if (!group || !overall) return [];
    return [
      { name: "나 (이번 달)", amount: Math.round(myTotal) },
      { name: groupName ? `${groupName} 평균` : "내 연령대", amount: Math.round(group.totalPerPerson) },
      { name: "전체 평균", amount: Math.round(overall.totalPerPerson) },
    ];
  }, [group, overall, myTotal, groupName]);

  const categoryData = useMemo(() => {
    if (!group || !overall) return [];
    return group.categories.map((c, i) => ({
      name: c.name,
      me: Math.round(
        c.spendingIndexes.reduce((acc, i) => acc + (mySpendingByIndex.get(i) ?? 0), 0)
      ),
      mine: Math.round(c.perPerson),
      all: Math.round(overall.categories[i].perPerson),
      spendingIndexes: c.spendingIndexes,
    }));
  }, [group, overall, mySpendingByIndex]);

  const diffRate =
    group && group.totalPerPerson > 0 && myTotal > 0
      ? ((myTotal - group.totalPerPerson) / group.totalPerPerson) * 100
      : null;

  return (
    <div className="mt-10">
      <Card>
        <CardHeader className="flex gap-2 sm:items-center border-b py-5 sm:flex-row px-4 sm:px-5">
          <div className="grid flex-1 gap-1 text-left">
            <CardTitle>또래 지출 비교</CardTitle>
            <CardDescription>
              {groupName
                ? `내 월 지출과 ${groupName} 평균 비교`
                : "연령대별 월평균 지출"}
            </CardDescription>
          </div>
          {stats && (
            <Badge variant="secondary" className="self-start sm:self-center">
              {stats.basisLabel}
            </Badge>
          )}
        </CardHeader>

        <CardContent className="pt-6 px-4 sm:px-5 space-y-6">
          {isLoading && <Skeleton className="h-48" />}

          {error && (
            <p className="text-sm text-destructive">
              통계를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
            </p>
          )}

          {!groupName && (
            <div className="flex flex-col items-center gap-3 py-6 text-center text-sm text-muted-foreground">
              <Users />
              <p>설정에서 연령대를 선택하면 또래와 지출을 비교할 수 있어요.</p>
              <Button asChild size="sm" variant="secondary">
                <Link to={paths.dashboard.settings}>연령대 설정하기</Link>
              </Button>
            </div>
          )}

          {group && overall && (
            <>
              {currency !== "KRW" && (
                <p className="text-xs text-amber-600 dark:text-amber-400">
                  통계는 원화(KRW) 기준이에요. 내 통화가{" "}
                  {currency ?? "설정되지 않아"} 환산 없이 그대로 비교해요.
                </p>
              )}

              <div>
                <p className="text-sm mb-2">
                  이번 달 지출은{" "}
                  <span className="font-semibold">{won(myTotal)}</span>
                  {diffRate !== null && (
                    <>
                      이고, {groupName} 평균보다{" "}
                      <span
                        className={
                          diffRate > 0
                            ? "font-semibold text-red-600 dark:text-red-400"
                            : "font-semibold text-green-700 dark:text-green-400"
                        }
                      >
                        {Math.abs(diffRate).toFixed(0)}%{" "}
                        {diffRate > 0 ? "많아요" : "적어요"}
                      </span>
                    </>
                  )}
                  {myTotal === 0 && (
                    <span className="text-muted-foreground">
                      이에요. 아직 기록된 지출이 없어요.
                    </span>
                  )}
                </p>
                <ChartContainer config={totalConfig} className="h-[160px] w-full">
                  <BarChart
                    data={totalData}
                    layout="vertical"
                    margin={{ left: 8, right: 56 }}
                  >
                    <XAxis type="number" hide />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={110}
                      tickLine={false}
                      axisLine={false}
                    />
                    <ChartTooltip
                      cursor={false}
                      content={
                        <ChartTooltipContent
                          formatter={(value) => won(Number(value))}
                        />
                      }
                    />
                    <Bar dataKey="amount" fill="var(--color-amount)" radius={4}>
                      <LabelList
                        dataKey="amount"
                        position="right"
                        className="fill-foreground"
                        fontSize={12}
                        formatter={(v: number) => compact(v)}
                      />
                    </Bar>
                  </BarChart>
                </ChartContainer>
              </div>

              <div>
                <p className="text-sm mb-2">
                  항목별 1인당 월 지출 (나 vs {groupName} 평균 vs 전체 평균)
                </p>
                <ChartContainer
                  config={categoryConfig}
                  className="w-full aspect-auto"
                  style={{ height: categoryData.length * 54 + 48 }}
                >
                  <BarChart
                    data={categoryData}
                    layout="vertical"
                    margin={{ left: 0, right: 8 }}
                    barGap={2}
                  >
                    <CartesianGrid horizontal={false} />
                    <XAxis
                      type="number"
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={compact}
                      fontSize={11}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      tickLine={false}
                      axisLine={false}
                      interval={0}
                      width={130}
                      fontSize={11}
                    />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          formatter={(value, name) => (
                            <span>
                              {categoryConfig[name as keyof typeof categoryConfig]?.label}{" "}
                              <b>{won(Number(value))}</b>
                            </span>
                          )}
                        />
                      }
                    />
                    <ChartLegend content={<ChartLegendContent />} verticalAlign="top" />
                    <Bar dataKey="me" fill="var(--color-me)" radius={3} barSize={10} />
                    <Bar dataKey="mine" fill="var(--color-mine)" radius={3} barSize={10} />
                    <Bar dataKey="all" fill="var(--color-all)" radius={3} barSize={10} />
                  </BarChart>
                </ChartContainer>
                {unmapped > 0 && (
                  <p className="text-xs text-muted-foreground">
                    이번 달 지출 중 {won(unmapped)}은 통계 항목과 연결되지 않은
                    카테고리라 위 그래프에서 빠졌어요.
                  </p>
                )}
              </div>
            </>
          )}
          {stats && (
            <p className="text-xs text-muted-foreground border-t pt-4">
              출처: 통계청 {stats.sourceName}. 가구당 지출을 평균 가구원 수로
              나눠 1인당 금액으로 비교해요.
              {stats.updatedAt &&
                ` 최종 갱신 ${format(stats.updatedAt, "yyyy. M. d.")}`}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default AgeComparison;
