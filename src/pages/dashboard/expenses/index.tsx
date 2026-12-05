import { paths } from "~/router/config";
import Header from "../common/header";
import DataTableSection from "./sections/data-table";

type Props = {};

const DashboardExpensesPage = (props: Props) => {
  return (
    <>
      <title>지출 - TailExpense</title>
      <Header
        title="지출"
        links={[
          { title: "홈", href: paths.dashboard.root },
          { title: "지출", href: paths.dashboard.expenses },
        ]}
      />
      <DataTableSection />
    </>
  );
};

export default DashboardExpensesPage;
