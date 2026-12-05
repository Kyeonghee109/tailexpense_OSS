import { format } from "date-fns";
import { Pause, Pencil, Play, Repeat, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ExpenseCreateModal } from "~/components/modals/expense/create";
import { frequencyLabel } from "~/components/modals/recurring/frequency";
import { RecurringUpdateModal } from "~/components/modals/recurring/update";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "~/components/ui/alert-dialog";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Skeleton } from "~/components/ui/skeleton";
import { useAppContext } from "~/contexts/app";
import { useCategories } from "~/db/hooks/category";
import {
  useDeleteRecurringExpense,
  useEditRecurringExpense,
  useRecurringExpenses,
} from "~/db/hooks/recurring-expense";
import { getNextOccurrence } from "~/db/services/recurring-expense";
import { paths } from "~/router/config";
import type { IRecurringExpense } from "~/types/expense";
import { formatCurrency } from "~/utils/currency";
import Header from "../common/header";

const fmt = (iso: string | null) => (iso ? format(iso, "yyyy. M. d.") : "—");

const DashboardRecurringPage = () => {
  const { currency } = useAppContext();
  const { data, isLoading } = useRecurringExpenses();
  const { data: categories } = useCategories();
  const { trigger: edit, isMutating: isEditing } = useEditRecurringExpense();
  const { trigger: remove, isMutating: isDeleting } =
    useDeleteRecurringExpense();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editItem, setEditItem] = useState<IRecurringExpense | null>(null);

  const categoryName = (id: string | null) =>
    categories?.find((c) => c._id === id)?.name ?? "미분류";

  const toggle = (item: IRecurringExpense) => {
    const resume = !item.isActive;
    if (resume && item.endDate && new Date(item.nextDate) > new Date(item.endDate)) {
      toast.error("이미 종료된 반복 지출이에요");
      return;
    }
    // On resume, skip occurrences missed while paused instead of backfilling them
    let nextDate = item.nextDate;
    if (resume) {
      const anchor = new Date(item.startDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      let next = new Date(item.nextDate);
      while (next < today) next = getNextOccurrence(next, item.frequency, anchor);
      if (item.endDate && next > new Date(item.endDate)) {
        toast.error("이미 종료된 반복 지출이에요");
        return;
      }
      nextDate = next.toISOString();
    }
    edit(
      {
        id: item._id,
        updates: {
          isActive: resume,
          nextDate,
          pausedReason: resume ? null : "MANUAL",
        },
      },
      {
        onSuccess: () =>
          toast.success(resume ? "반복 지출을 다시 시작했어요" : "반복 지출을 일시정지했어요"),
        onError: () => toast.error("반복 지출 변경에 실패했어요"),
      }
    );
  };

  const onConfirmDelete = () => {
    if (!deleteId) return;
    remove(deleteId, {
      onSuccess: () => {
        toast.success("반복 지출을 삭제했어요");
        setDeleteId(null);
      },
      onError: () => toast.error("삭제에 실패했어요"),
    });
  };

  return (
    <>
      <title>반복 지출 - TailExpense</title>
      <Header
        title="반복 지출"
        links={[
          { title: "홈", href: paths.dashboard.root },
          { title: "반복 지출", href: paths.dashboard.recurring },
        ]}
      />

      <div className="flex justify-end mb-4">
        <ExpenseCreateModal recurringOnly />
      </div>

      {isLoading && (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
      )}

      {!isLoading && !data?.length && (
        <Card>
          <CardContent className="flex flex-col items-center gap-2 py-10 text-muted-foreground">
            <Repeat />
            아직 반복 지출이 없어요.
          </CardContent>
        </Card>
      )}

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {data?.map((item) => (
          <Card key={item._id} className={item.isActive ? "" : "opacity-60"}>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium truncate">
                    {item.title || "제목 없음"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {categoryName(item.category)}
                  </p>
                </div>
                <p className="font-semibold whitespace-nowrap">
                  {formatCurrency(item.amount / 100, currency)}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">{frequencyLabel(item.frequency)}</Badge>
                <Badge variant={item.isActive ? "default" : "outline"}>
                  {item.isActive
                    ? "진행 중"
                    : item.pausedReason === "ENDED"
                      ? "종료"
                      : "일시정지"}
                </Badge>
              </div>

              <dl className="grid grid-cols-2 gap-1 text-xs">
                <dt className="text-muted-foreground">다음 기록일</dt>
                <dd>{item.isActive ? fmt(item.nextDate) : "—"}</dd>
                <dt className="text-muted-foreground">마지막 기록일</dt>
                <dd>{fmt(item.lastAppliedDate)}</dd>
                <dt className="text-muted-foreground">기간</dt>
                <dd>
                  {fmt(item.startDate)} ~ {item.endDate ? fmt(item.endDate) : "∞"}
                </dd>
              </dl>

              <div className="flex justify-end gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditItem(item)}
                >
                  <Pencil />
                  수정
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={isEditing}
                  onClick={() => toggle(item)}
                >
                  {item.isActive ? <Pause /> : <Play />}
                  {item.isActive ? "일시정지" : "다시 시작"}
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => setDeleteId(item._id)}
                >
                  <Trash2 />
                  삭제
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <RecurringUpdateModal data={editItem} onClose={() => setEditItem(null)} />

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>이 반복 지출을 삭제할까요?</AlertDialogTitle>
            <AlertDialogDescription>
              앞으로 이 반복 지출은 기록되지 않아요. 이미 기록된 지출은 그대로 남아요.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>취소</AlertDialogCancel>
            <AlertDialogAction disabled={isDeleting} onClick={onConfirmDelete}>
              삭제
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default DashboardRecurringPage;
