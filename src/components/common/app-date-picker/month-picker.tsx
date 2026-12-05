import { addYears, format, setMonth, subYears } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";

interface MonthPickerProps {
  date: Date;
  onDateChange: (date: Date) => void;
  className?: string;
}

export function MonthPicker({
  date,
  onDateChange,
  className,
}: MonthPickerProps) {
  const handlePrevYear = () => onDateChange(subYears(date, 1));
  const handleNextYear = () => onDateChange(addYears(date, 1));

  const handleMonthSelect = (month: number) => {
    onDateChange(setMonth(date, month));
  };

  const months = [
    "1월",
    "2월",
    "3월",
    "4월",
    "5월",
    "6월",
    "7월",
    "8월",
    "9월",
    "10월",
    "11월",
    "12월",
  ];

  return (
    <div className={cn("w-full max-w-sm mx-auto", className)}>
      <div className="flex items-center justify-between mb-4">
        <Button
          variant="outline"
          size="icon"
          onClick={handlePrevYear}
          aria-label="이전 연도"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="text-lg font-semibold">{format(date, "yyyy년")}</div>
        <Button
          variant="outline"
          size="icon"
          onClick={handleNextYear}
          aria-label="다음 연도"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {months.map((month, index) => (
          <Button
            key={month}
            variant={date.getMonth() === index ? "default" : "secondary"}
            className="w-full"
            size="sm"
            onClick={() => handleMonthSelect(index)}
          >
            {month}
          </Button>
        ))}
      </div>
    </div>
  );
}
