import type { ColumnDef } from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  MoreHorizontal,
  MoreVertical,
} from "lucide-react";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Checkbox } from "~/components/ui/checkbox";
import { ResponsiveDropdown } from "~/components/ui/responsive-dropdown";
import type { ICategory } from "~/types/category";
import { getForegroundColor } from "~/utils/color";

type Props = {
  onDelete: (id: string) => void;
  onUpdate: (data: ICategory) => void;
};
const getColumns = (props: Props): ColumnDef<ICategory>[] => {
  const { onDelete, onUpdate } = props;

  return [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && "indeterminate")
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="전체 선택"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="행 선택"
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: "name",
      header: ({ column }) => {
        return (
          <div className="flex items-center gap-2">
            이름
            <button
              className="hover:text-foreground"
              onClick={() => column.toggleSorting()}
            >
              {column.getIsSorted() === "asc" && (
                <ArrowDown size={14} className="text-brand" />
              )}
              {column.getIsSorted() === "desc" && (
                <ArrowUp size={14} className="text-brand" />
              )}
              {!column.getIsSorted() && <ArrowUpDown size={14} />}
            </button>
          </div>
        );
      },
      cell: ({ row }) => (
        <div className="capitalize">{row.getValue("name") || "Untitled"}</div>
      ),
    },
    {
      accessorKey: "color",
      header: "색상",
      cell: ({ row }) => {
        const { color } = row.original;
        return (
          <Badge
            style={{ background: color, color: getForegroundColor(color) }}
          >
            {color}
          </Badge>
        );
      },
    },
    {
      id: "actions",
      enableHiding: false,
      cell: ({ row }) => {
        const category = row.original;

        return (
          <ResponsiveDropdown
            contentProps={{ align: "end" }}
            trigger={
              <Button variant="ghost" size="icon" className="size-8">
                <span className="sr-only">메뉴 열기</span>
                <MoreHorizontal className="max-md:hidden" />
                <MoreVertical className="md:hidden" />
              </Button>
            }
            triggerProps={{ asChild: true }}
            options={[
              { type: "Label", label: "작업" },
              { type: "Separator", label: "" },
              {
                type: "Item",
                label: "수정",
                props: {
                  onClick: () => onUpdate({ ...category }),
                },
              },
              {
                type: "Item",
                label: "삭제",
                props: {
                  onClick: () => onDelete(category._id),
                  variant: "destructive",
                },
              },
            ]}
          />
        );
      },
    },
  ];
};

export default getColumns;
