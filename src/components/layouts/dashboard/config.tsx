import {
  ArrowRightLeft,
  Landmark,
  LayoutDashboard,
  Repeat,
  Settings,
  Tag,
} from "lucide-react";
import { paths } from "~/router/config";

export const generalLinks = [
  {
    title: "대시보드",
    url: paths.dashboard.root,
    icon: LayoutDashboard,
  },
  {
    title: "지출",
    url: paths.dashboard.expenses,
    icon: ArrowRightLeft,
  },
  {
    title: "카테고리",
    url: paths.dashboard.categories,
    icon: Tag,
  },
  {
    title: "반복 지출",
    url: paths.dashboard.recurring,
    icon: Repeat,
  },
  {
    title: "예산",
    url: paths.dashboard.budgets,
    icon: Landmark,
  },
];

export const systemLinks = [
  {
    title: "설정",
    url: paths.dashboard.settings,
    icon: Settings,
  },
];
