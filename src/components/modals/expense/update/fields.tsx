import {
  RHFDateField,
  RHFNumberField,
  RHFTextField,
} from "~/components/common/rhf";
import CategoryField from "../common/category-field";

type Props = {};

const Fields = (_props: Props) => {
  return (
    <div className="mb-10 space-y-3">
      <RHFTextField name="title" label="내용" />
      <RHFNumberField name="amount" label="금액" />
      <CategoryField />
      <RHFDateField name="date" label="날짜" />
    </div>
  );
};

export default Fields;
