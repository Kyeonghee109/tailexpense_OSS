import { useEffect, useState } from "react";
import { fetchConsumerPriceIndex, type CpiCategoryData } from "~/api/kosis-api";
import { getExpenses } from "~/db/services/expense";
import { formatCurrency } from "~/utils/currency";

interface CpiBannerProps {
  currentAmount?: number; // 모달에서 현재 입력 중인 금액 (원 단위)
  targetDate?: Date;      // 모달에서 선택된 지출 날짜
}

export function CpiBanner({ currentAmount = 0, targetDate = new Date() }: CpiBannerProps) {
  const [cpiList, setCpiList] = useState<CpiCategoryData[]>([]);
  const [selectedCode, setSelectedCode] = useState<string>("0"); // 기본: 총지수
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  // 사용자 실제 지출 데이터 (단위: 원)
  const [thisMonthSaved, setThisMonthSaved] = useState<number>(0);
  const [lastMonthTotal, setLastMonthTotal] = useState<number>(0);

  // 1. 통계청 KOSIS 물가지수 조회
  useEffect(() => {
    fetchConsumerPriceIndex()
      .then((data) => {
        setCpiList(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  // 2. IndexedDB에서 이번 달 & 지난 달 사용자 실제 지출 합계 조회
  useEffect(() => {
    const fetchUserSpending = async () => {
      try {
        const year = targetDate.getFullYear();
        const month = targetDate.getMonth();

        const thisStart = new Date(year, month, 1, 0, 0, 0, 0).toISOString();
        const thisEnd = new Date(year, month + 1, 0, 23, 59, 59, 999).toISOString();

        const lastStart = new Date(year, month - 1, 1, 0, 0, 0, 0).toISOString();
        const lastEnd = new Date(year, month, 0, 23, 59, 59, 999).toISOString();

        const [thisExpenses, lastExpenses] = await Promise.all([
          getExpenses(thisStart, thisEnd),
          getExpenses(lastStart, lastEnd),
        ]);

        // DB 저장 단위가 * 100 이므로 100으로 나누어 실제 금액 환산
        const thisSum = thisExpenses.reduce((acc, cur) => acc + cur.amount, 0) / 100;
        const lastSum = lastExpenses.reduce((acc, cur) => acc + cur.amount, 0) / 100;

        setThisMonthSaved(thisSum);
        setLastMonthTotal(lastSum);
      } catch (e) {
        console.error("Failed to load spending comparison:", e);
      }
    };

    fetchUserSpending();
  }, [targetDate]);

  const currentCpi = cpiList.find((item) => item.categoryCode === selectedCode);

  // 현재 입력 중인 금액을 합산한 이번 달 예상 총 지출
  const projectedThisMonth = thisMonthSaved + (Number(currentAmount) || 0);

  // 사용자 지출 전월 대비 증감률 (%)
  const userChangeRate =
    lastMonthTotal > 0 ? Number((((projectedThisMonth - lastMonthTotal) / lastMonthTotal) * 100).toFixed(1)) : null;

  // 물가 상승률 대비 내 소비 초과 폭 (%p)
  const gapRate =
    currentCpi && userChangeRate !== null ? Number((userChangeRate - currentCpi.momRate).toFixed(1)) : null;

  return (
    <div className="my-3 rounded-lg border p-3 text-sm bg-muted/40 space-y-2.5">
      <div className="font-semibold flex items-center justify-between">
        <span>Consumer Prices vs. My Spending (KOSIS)</span>
      </div>

      {loading && <p className="text-muted-foreground text-xs">Loading consumer price index...</p>}
      {error && <p className="text-destructive text-xs">{error}</p>}

      {!loading && !error && cpiList.length > 0 && (
        <>
          <select
            className="w-full rounded-md border bg-background px-2.5 py-1.5 text-sm"
            value={selectedCode}
            onChange={(e) => setSelectedCode(e.target.value)}
          >
            {cpiList.map((item) => (
              <option key={item.categoryCode} value={item.categoryCode}>
                Compare with: {item.categoryName}
              </option>
            ))}
          </select>

          {currentCpi && (
            <div className="rounded-md bg-background p-2.5 border space-y-1.5 text-xs">
              {/* 1) 국가 공식 소비자물가지수 */}
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  Consumer price index ({currentCpi.latestPeriod.slice(0, 4)}.{currentCpi.latestPeriod.slice(4)}:{" "}
                  {currentCpi.latestIndex})
                </span>
                <span className={currentCpi.momRate > 0 ? "text-red-500 font-semibold" : "text-blue-600 font-semibold"}>
                  MoM {currentCpi.momRate > 0 ? `+${currentCpi.momRate}%` : `${currentCpi.momRate}%`}
                </span>
              </div>

              {/* 2) 내 실제 소비 변동률 */}
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  My spending this month ({formatCurrency(projectedThisMonth, "KRW", { maximumFractionDigits: 0 })})
                </span>
                {userChangeRate !== null ? (
                  <span className={userChangeRate > 0 ? "text-red-500 font-semibold" : "text-emerald-600 font-semibold"}>
                    MoM {userChangeRate > 0 ? `+${userChangeRate}%` : `${userChangeRate}%`}
                  </span>
                ) : (
                  <span className="text-muted-foreground">No spending last month</span>
                )}
              </div>

              {/* 3) 물가 대비 내 소비 진단 */}
              <div className="pt-1.5 border-t font-medium">
                {gapRate !== null ? (
                  gapRate > 0 ? (
                    <p className="text-red-600">
                      ⚠️ Your spending is growing <strong>{gapRate}%p faster</strong> than consumer prices.
                    </p>
                  ) : (
                    <p className="text-emerald-600">
                      ✅ Your spending is growing <strong>{Math.abs(gapRate)}%p slower</strong> than consumer prices.
                    </p>
                  )
                ) : (
                  <p className="text-muted-foreground">
                    Prices changed <strong>{currentCpi.yoyRate > 0 ? `+${currentCpi.yoyRate}%` : `${currentCpi.yoyRate}%`}</strong> year over year. Add last month's expenses to compare your spending.
                  </p>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}