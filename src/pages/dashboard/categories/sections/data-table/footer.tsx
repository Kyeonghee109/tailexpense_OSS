import { Button } from "~/components/ui/button";
import type { TableType } from "./types";

type Props = {
  table: TableType;
};

const Footer = (props: Props) => {
  const { table } = props;
  return (
    <div className="flex items-center justify-end flex-col-reverse sm:flex-row gap-2">
      <div className="flex-1 text-sm text-muted-foreground max-md:hidden">
        {table.getFilteredRowModel().rows.length}개 중{" "}
        {table.getFilteredSelectedRowModel().rows.length}개 선택됨
      </div>
      <div className="space-x-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          이전
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          다음
        </Button>
      </div>
    </div>
  );
};

export default Footer;
