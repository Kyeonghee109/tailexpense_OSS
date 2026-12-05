import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import { Form } from "~/components/ui/form";
import { ResponsiveModal } from "~/components/ui/responsive-modal";
import { useAddCategory } from "~/db/hooks";
import { generateRandomColor } from "~/utils/color";
import Fields from "./fields";
import { Schema, type SchemaType } from "./schema";

export const CategoryCreateModal = () => {
  const [modal, setModal] = useState(false);
  const { trigger, isMutating } = useAddCategory();

  const defaultValues: SchemaType = {
    name: "",
    color: generateRandomColor(),
  };

  const formOptions = useForm({ defaultValues, resolver: zodResolver(Schema) });
  const { handleSubmit, reset } = formOptions;

  const onSubmit: SubmitHandler<SchemaType> = async (values) => {
    await trigger(
      {
        ...values,
      },
      {
        onSuccess: () => {
          toast.success("카테고리를 추가했어요");
          reset(defaultValues);
          setModal(false);
        },
        onError: () => {
          toast.error("카테고리 추가에 실패했어요");
        },
      }
    );
  };

  return (
    <>
      <Button variant="secondary" onClick={() => setModal(true)}>
        새로 추가
      </Button>
      <ResponsiveModal
        title="새 카테고리"
        description=""
        contentProps={{ className: "md:max-w-[425px]" }}
        open={modal}
        onOpenChange={setModal}
      >
        <Form {...formOptions}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Fields />
            <div className="text-right">
              <Button
                type="submit"
                disabled={isMutating}
                className="w-full md:w-auto"
              >
                추가
              </Button>
            </div>
          </form>
        </Form>
      </ResponsiveModal>
    </>
  );
};
