import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import {
  RHFDateField,
  RHFNumberField,
  RHFSelectField,
  RHFTextField,
} from "~/components/common/rhf";
import { Button } from "~/components/ui/button";
import { Form } from "~/components/ui/form";
import { ResponsiveModal } from "~/components/ui/responsive-modal";
import { useEditRecurringExpense } from "~/db/hooks/recurring-expense";
import type { IRecurringExpense } from "~/types/expense";
import CategoryField from "../expense/common/category-field";
import { frequencyOptions } from "./frequency";

const Schema = z
  .object({
    title: z.string().default("").optional(),
    amount: z
      .number()
      .int("금액은 정수로 입력해 주세요")
      .nonnegative("금액은 0 이상이어야 해요"),
    category: z.string().nullable().default(null),
    frequency: z.enum(["DAILY", "WEEKLY", "MONTHLY", "YEARLY"]),
    nextDate: z.date({ message: "올바른 날짜를 선택해 주세요" }),
    endDate: z.date().nullable().optional(),
  })
  .refine((v) => !v.endDate || v.endDate >= v.nextDate, {
    message: "종료일은 다음 기록일과 같거나 이후여야 해요",
    path: ["endDate"],
  });

type SchemaType = z.infer<typeof Schema>;

type Props = {
  data: IRecurringExpense | null;
  onClose: () => void;
};

export const RecurringUpdateModal = ({ data, onClose }: Props) => {
  const { trigger, isMutating } = useEditRecurringExpense();

  const defaultValues: SchemaType = useMemo(
    () => ({
      title: data?.title || "",
      amount: data ? data.amount / 100 : (undefined as unknown as number),
      category: data?.category || "",
      frequency: data?.frequency || "MONTHLY",
      nextDate: data ? new Date(data.nextDate) : new Date(),
      endDate: data?.endDate ? new Date(data.endDate) : null,
    }),
    [data]
  );

  const formOptions = useForm({ defaultValues, resolver: zodResolver(Schema) });
  const { handleSubmit, reset } = formOptions;

  useEffect(() => {
    reset(defaultValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValues]);

  const onSubmit: SubmitHandler<SchemaType> = async (values) => {
    if (!data) return;
    const nextDate = values.nextDate.toISOString();
    // Re-anchor the schedule when its timing changes so future dates follow the new rhythm
    const endDate = values.endDate ? values.endDate.toISOString() : null;
    // A rule that stopped only because it passed its end date runs again
    // once the end date is extended (or removed). Manual pauses stay paused.
    const reactivate =
      !data.isActive &&
      data.pausedReason === "ENDED" &&
      (!values.endDate || values.endDate >= values.nextDate);
    const rescheduled =
      values.frequency !== data.frequency || nextDate !== data.nextDate;

    await trigger(
      {
        id: data._id,
        updates: {
          title: values.title,
          amount: values.amount * 100,
          category: values.category || null,
          frequency: values.frequency,
          nextDate,
          endDate,
          ...(reactivate ? { isActive: true, pausedReason: null } : {}),
          ...(rescheduled ? { startDate: nextDate } : {}),
        },
      },
      {
        onSuccess: () => {
          toast.success(
            reactivate
              ? "반복 지출을 수정하고 다시 시작했어요"
              : "반복 지출을 수정했어요"
          );
          onClose();
        },
        onError: () => toast.error("반복 지출 수정에 실패했어요"),
      }
    );
  };

  return (
    <ResponsiveModal
      title="반복 지출 수정"
      description="앞으로 기록될 지출에만 적용돼요. 이미 기록된 지출은 그대로예요."
      contentProps={{ className: "md:max-w-[425px]" }}
      open={!!data}
      onOpenChange={() => onClose()}
      footer={
        <Button type="submit" form="recurring-update-form" disabled={isMutating}>
          수정
        </Button>
      }
    >
      <Form {...formOptions}>
        <form id="recurring-update-form" onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-10 space-y-3">
            <RHFTextField name="title" label="내용" />
            <RHFNumberField name="amount" label="금액" />
            <CategoryField />
            <RHFSelectField name="frequency" label="반복 주기" options={frequencyOptions} />
            <RHFDateField name="nextDate" label="다음 기록일" />
            <RHFDateField
              name="endDate"
              label="종료일 (선택)"
              description="비워두면 계속 반복돼요."
            />
          </div>
        </form>
      </Form>
    </ResponsiveModal>
  );
};
