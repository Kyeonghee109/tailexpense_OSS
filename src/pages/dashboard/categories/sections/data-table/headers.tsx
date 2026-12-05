import { CategoryCreateModal } from "~/components/modals/category";
import BulkDeleteButton from "~/components/common/bulk-delete-button";
import { Input } from "~/components/ui/input";
import { deleteCategory } from "~/db/services/category";
import type { TableType } from "./types";

type Props = {
  table: TableType;
};

const Headers = (props: Props) => {
  const { table } = props;
  return (
    <div className="flex sm:items-center mb-4 gap-2 justify-between flex-col sm:flex-row">
      <div className="flex items-center gap-2">
        <Input
          placeholder="이름 검색..."
          value={(table.getColumn("name")?.getFilterValue() as string) ?? ""}
          onChange={(event) =>
            table.getColumn("name")?.setFilterValue(event.target.value)
          }
          className="max-w-sm w-full"
        />
      </div>
      <div className="flex items-stretch flex-col sm:flex-row sm:items-center gap-2">
        <BulkDeleteButton table={table} itemName="카테고리" onDelete={deleteCategory} />
        <CategoryCreateModal />
      </div>
    </div>
  );
};

export default Headers;
