import { LucideBox } from "lucide-react";
import { useMemo } from "react";
import { Label, Pie, PieChart } from "recharts";

import { Card, CardContent } from "~/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "~/components/ui/chart";
import { useAppContext } from "~/contexts/app";
import { useCategoryStats } from "~/db/hooks";
import useResponsiveValue from "~/hooks/use-responsive-value";
import { formatCurrency } from "~/utils/currency";

type Props = {};

const MonthlyUsage = (props: Props) => {
  const { date, currency } = useAppContext();
  const { data } = useCategoryStats(date);

  const chartConfig = useMemo(() => {
    if (!Array.isArray(data) || data.length <= 0) return {};

    return data.reduce((prev, curr) => {
      prev[curr._id] = {
        label: curr.name,
        color: curr.color,
      };

      return prev;
    }, {} as ChartConfig);
  }, [data]);

  const chartData = useMemo(() => {
    if (!Array.isArray(data) || data.length <= 0) return [];

    return data.map((item) => ({
      ...item,
      total: item.total / 100,
      fill: `var(--color-${item._id})`,
    }));
  }, [data]);

  const total = useMemo(() => {
    return chartData.reduce((acc, curr) => acc + curr.total, 0);
  }, [chartData]);
  const innerRadius = useResponsiveValue({ "2xl": 70, sm: 60 });
  const isEmpty = !data?.length || !data?.find((item) => !!item.total);

  return (
    <div className="h-full flex flex-col">
      <h3 className="text-base font-semibold mb-3">
        이번 달 카테고리별 지출
      </h3>
      <Card className="flex-1 flex flex-col justify-center">
        <CardContent className="p-0 relative">
          <ChartContainer
            config={chartConfig}
            className="aspect-square max-h-[400px] mx-auto"
          >
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Pie
                data={chartData}
                dataKey="total"
                nameKey="name"
                innerRadius={innerRadius}
                strokeWidth={5}
              >
                <Label
                  content={({ viewBox }) => {
                    if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                      return (
                        <text
                          x={viewBox.cx}
                          y={viewBox.cy}
                          textAnchor="middle"
                          dominantBaseline="middle"
                        >
                          <tspan
                            x={viewBox.cx}
                            y={viewBox.cy}
                            className="fill-foreground text-lg sm:text-xl 2xl:text-2xl font-bold"
                          >
                            {/* 금액이 길면 도넛 안쪽 원을 넘치므로 1천만 이상은 축약 표시 */}
                            {formatCurrency(
                              total,
                              currency,
                              total >= 10_000_000
                                ? { notation: "compact", maximumFractionDigits: 1 }
                                : { minimumFractionDigits: 0 }
                            )}
                          </tspan>
                          <tspan
                            x={viewBox.cx}
                            y={(viewBox.cy || 0) + 24}
                            className="fill-muted-foreground"
                          >
                            지출
                          </tspan>
                        </text>
                      );
                    }
                  }}
                />
              </Pie>
            </PieChart>
          </ChartContainer>
          {isEmpty && (
            <div className="absolute top-0 left-0 flex flex-col items-center justify-center w-full h-full">
              <LucideBox className="text-muted-foreground mb-3" />
              <p className="text-muted-foreground text-sm">
                아직 표시할 내용이 없어요
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default MonthlyUsage;
