import type { RecurringFrequency } from "~/types/expense";

export const frequencyOptions: { label: string; value: RecurringFrequency }[] = [
  { label: "매일", value: "DAILY" },
  { label: "매주", value: "WEEKLY" },
  { label: "매월", value: "MONTHLY" },
  { label: "매년", value: "YEARLY" },
];

export const frequencyLabel = (f: RecurringFrequency) =>
  frequencyOptions.find((o) => o.value === f)?.label ?? f;
