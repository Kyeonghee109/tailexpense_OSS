import { RHFComboField } from "~/components/common/rhf";
import { useCategories } from "~/db/hooks";

const CategoryField = () => {
  const { data } = useCategories();

  return (
    <RHFComboField
      name="category"
      placeholder="카테고리 선택"
      label="카테고리"
      options={[
        { label: "없음", value: "" },
        ...(data?.map((category) => ({
          value: category._id,
          label: category.name,
        })) || []),
      ]}
      queryPlaceholder="카테고리 검색"
      emptyPlaceholder="카테고리가 없어요"
    />
  );
};

export default CategoryField;
