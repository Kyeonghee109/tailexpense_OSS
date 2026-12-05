import { paths } from "~/router/config";
import Header from "../common/header";
import DataTableSection from "./sections/data-table";

type Props = {};

const DashboardBudgetsPage = (props: Props) => {
  return (
    <>
      <title>예산 - TailExpense</title>
      <Header
        title="예산"
        links={[
          { title: "홈", href: paths.dashboard.root },
          { title: "예산", href: paths.dashboard.budgets },
        ]}
      />
      <DataTableSection />
    </>
  );
};

export default DashboardBudgetsPage;
