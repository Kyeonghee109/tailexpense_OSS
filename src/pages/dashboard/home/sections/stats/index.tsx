import { useAppContext } from "~/contexts/app";
import { useStats } from "~/db/hooks";
import StatCard from "./card";
import StatCardSkeleton from "./card-skeleton";

type Props = {};

const StatsSection = (_props: Props) => {
  const { date } = useAppContext();
  const { data } = useStats(date);

  return (
    <div className="mb-10 w-full">
      <h3 className="text-sm uppercase mb-3 font-medium text-muted-foreground">
        요약
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {!!data ? (
          <>
            <StatCard
              title="예산"
              amount={data.budget}
              increment={data.budgetIncrease}
            />
            <StatCard
              title="잔액"
              amount={data.balance}
              increment={data.balanceIncrease}
            />
            <StatCard
              title="지출"
              amount={data.expenses}
              increment={data.expenseIncrease}
            />
          </>
        ) : (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        )}
      </div>
    </div>
  );
};

export default StatsSection;
