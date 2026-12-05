import type { Table } from "@tanstack/react-table";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { mutate } from "swr";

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
import { Button } from "~/components/ui/button";

type Props<T extends { _id: string }> = {
  table: Table<T>;
  /** 알림 문구에 쓸 이름 (예: "예산") */
  itemName: string;
  onDelete: (id: string) => Promise<unknown>;
};

/** 표에서 체크한 행을 한 번에 삭제하는 버튼. 선택한 행이 있을 때만 보인다. */
const BulkDeleteButton = <T extends { _id: string }>({
  table,
  itemName,
  onDelete,
}: Props<T>) => {
  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const selected = table.getSelectedRowModel().rows;

  if (selected.length === 0) return null;

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await Promise.all(selected.map((row) => onDelete(row.original._id)));
      table.resetRowSelection();
      // 목록과 대시보드 통계를 모두 새로 불러온다
      await mutate(() => true);
      toast.success(`${itemName} ${selected.length}개를 삭제했어요`);
      setOpen(false);
    } catch {
      toast.error(`${itemName} 삭제에 실패했어요`);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="text-destructive hover:text-destructive"
        onClick={() => setOpen(true)}
      >
        <Trash2 />
        선택 삭제 ({selected.length})
      </Button>
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {itemName} {selected.length}개를 삭제할까요?
            </AlertDialogTitle>
            <AlertDialogDescription>
              삭제하면 되돌릴 수 없어요. 선택한 항목이 영구적으로 삭제돼요.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>취소</AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeleting}
              onClick={(e) => {
                e.preventDefault();
                handleDelete();
              }}
            >
              삭제
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default BulkDeleteButton;
