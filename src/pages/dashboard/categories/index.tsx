import { paths } from "~/router/config";
import Header from "../common/header";
import DataTableSection from "./sections/data-table";

type Props = {};

const DashboardCategoriesPage = (props: Props) => {
  return (
    <>
      <title>카테고리 - TailExpense</title>
      <Header
        title="카테고리"
        links={[
          { title: "홈", href: paths.dashboard.root },
          { title: "카테고리", href: paths.dashboard.categories },
        ]}
      />
      <DataTableSection />
    </>
  );
};

export default DashboardCategoriesPage;
