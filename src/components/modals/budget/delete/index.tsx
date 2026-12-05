import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import { ResponsiveModal } from "~/components/ui/responsive-modal";
import { useDeleteBudget } from "~/db/hooks";

type Props = {
  data: string | null;
  onClose: () => void;
};

export const BudgetDeleteModal = (props: Props) => {
  const { data, onClose } = props;
  const { trigger, isMutating } = useDeleteBudget();

  const onConfirm = () => {
    if (!data) return;
    trigger(data, {
      onSuccess: () => {
        toast.success("예산을 삭제했어요");
        onClose();
      },
      onError: () => {
        toast.error("예산 삭제에 실패했어요");
      },
    });
  };

  return (
    <>
      <ResponsiveModal
        title="정말 삭제할까요?"
        description="삭제하면 되돌릴 수 없어요. 선택한 예산이 영구적으로 삭제돼요."
        contentProps={{ className: "md:max-w-[425px]" }}
        open={!!data}
        onOpenChange={onClose}
      >
        <div className="flex flex-col gap-1 md:flex-row-reverse w-full">
          <Button
            disabled={isMutating}
            onClick={onConfirm}
            variant={"destructive"}
          >
            삭제
          </Button>
          <Button disabled={isMutating} onClick={onClose} variant={"secondary"}>
            취소
          </Button>
        </div>
      </ResponsiveModal>
    </>
  );
};
