import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import { Form } from "~/components/ui/form";
import { ResponsiveModal } from "~/components/ui/responsive-modal";
import { useEditBudget } from "~/db/hooks";
import type { IBudget } from "~/types/budget";
import Fields from "./fields";
import { Schema, type SchemaType } from "./schema";

type Props = {
  data: IBudget | null;
  onClose: () => void;
};

export const BudgetUpdateModal = (props: Props) => {
  const { data, onClose } = props;
  const { trigger, isMutating } = useEditBudget();

  const defaultValues: SchemaType = useMemo(
    () => ({
      amount: data?.amount ? data.amount / 100 : ("" as unknown as number),
      month: data?.month
        ? new Date(new Date(data.month).setHours(0, 0, 0, 0))
        : new Date(),
    }),
    [data]
  );

  const formOptions = useForm({ defaultValues, resolver: zodResolver(Schema) });
  const { handleSubmit, reset } = formOptions;

  const onSubmit: SubmitHandler<SchemaType> = async (values) => {
    if (!data) return;

    await trigger(
      {
        id: data._id,
        updates: { amount: values.amount * 100 },
      },
      {
        onSuccess: () => {
          toast.success("예산을 수정했어요");
          reset();
          onClose();
        },
        onError: () => {
          toast.error("예산 수정에 실패했어요");
        },
      }
    );
  };

  useEffect(() => {
    reset(defaultValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValues]);

  return (
    <ResponsiveModal
      title="예산 수정"
      description=""
      contentProps={{ className: "md:max-w-[425px]" }}
      open={!!data}
      onOpenChange={onClose}
    >
      <Form {...formOptions}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Fields />
          <div className="text-right">
            <Button
              className="w-full md:w-auto"
              type="submit"
              disabled={isMutating}
            >
              수정
            </Button>
          </div>
        </form>
      </Form>
    </ResponsiveModal>
  );
};
