import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import { PriceComparisonBox } from "~/components/price-comparison-box";
import { Button } from "~/components/ui/button";
import { DialogFooter } from "~/components/ui/dialog";
import { Form } from "~/components/ui/form";
import { ResponsiveModal } from "~/components/ui/responsive-modal";
import { useAddExpense } from "~/db/hooks/expense";
import { useAddRecurringExpense } from "~/db/hooks/recurring-expense";
import { checkBudgetThreshold } from "~/utils/budget-alert";
import Fields from "./fields";
import { Schema, type SchemaType } from "./schema";
import { CpiBanner } from "~/components/cpi-banner";



const defaultValues: SchemaType = {
  amount: undefined as unknown as number,
  category: "",
  date: new Date(),
  title: "",
  isRecurring: false,
  frequency: "MONTHLY",
  endDate: null,
};

type Props = {
  /** 반복 지출 페이지에서 쓰는 반복 지출 전용 등록 창 */
  recurringOnly?: boolean;
};

export const ExpenseCreateModal = ({ recurringOnly = false }: Props) => {
  const [modal, setModal] = useState(false);
  const { trigger: addExpense, isMutating: isAdding } = useAddExpense();
  const { trigger: addRecurring, isMutating: isAddingRecurring } =
    useAddRecurringExpense();
  const isMutating = isAdding || isAddingRecurring;
  const initialValues = { ...defaultValues, isRecurring: recurringOnly };
  const formOptions = useForm({ defaultValues: initialValues, resolver: zodResolver(Schema) });
  const { handleSubmit, reset, watch } = formOptions;
  const currentAmount = Number(watch("amount")) || 0;
  const currentDate = watch("date");

  const onSubmit: SubmitHandler<SchemaType> = async (values) => {
    const { isRecurring, frequency, endDate, ...expense } = values;
    const newAmountScaled = expense.amount * 100;

    const onError = () => toast.error("지출 등록에 실패했어요");

    if (isRecurring) {
      await addRecurring(
        {
          title: expense.title,
          category: expense.category,
          amount: newAmountScaled,
          frequency,
          startDate: expense.date.toISOString(),
          endDate: endDate ? endDate.toISOString() : null,
        },
        {
          onSuccess: async () => {
            // budget check runs in the scheduler for the expenses it adds
            toast.success("반복 지출을 등록했어요");
            reset(initialValues);
            setModal(false);
          },
          onError,
        }
      );
      return;
    }

    await addExpense(
      {
        ...expense,
        date: expense.date.toISOString(),
        amount: newAmountScaled,
      },
      {
        onSuccess: async () => {
          toast.success("지출을 등록했어요");

          await checkBudgetThreshold(expense.date);

          reset(initialValues);
          setModal(false);
        },
        onError,
      }
    );
  };

  return (
    <>
      <Button variant="secondary" onClick={() => setModal(true)}>
        새로 추가
      </Button>
      <ResponsiveModal
        title={recurringOnly ? "새 반복 지출" : "새 지출"}
        description={
          recurringOnly
            ? "정해진 주기마다 자동으로 기록할 지출을 등록하세요."
            : "내용을 입력해 새 지출을 등록하세요."
        }
        contentProps={{ className: "md:max-w-[425px]" }}
        open={modal}
        onOpenChange={setModal}
      >
        <Form {...formOptions}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Fields recurringOnly={recurringOnly} />
            {!recurringOnly && (
              <CpiBanner currentAmount={Number(currentAmount) || 0} targetDate={currentDate} />
            )}
            <DialogFooter>
              <Button type="submit" disabled={isMutating}>
                등록
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </ResponsiveModal>
    </>
  );
};