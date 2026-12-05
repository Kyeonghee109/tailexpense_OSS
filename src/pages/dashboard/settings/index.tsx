import SeedData from "~/components/common/seed-data";
import { paths } from "~/router/config";
import Header from "../common/header";
import DataManagementSection from "./sections/data-management";
import PersonalInfoSection from "./sections/personal-info";

type Props = {};

const DashboardSettingsPage = (props: Props) => {
  return (
    <>
      <title>설정 - TailExpense</title>
      <Header
        title="설정"
        links={[
          { title: "홈", href: paths.dashboard.root },
          { title: "설정", href: paths.dashboard.settings },
        ]}
      />
      <PersonalInfoSection />
      <DataManagementSection />
      <SeedData />
    </>
  );
};

export default DashboardSettingsPage;
