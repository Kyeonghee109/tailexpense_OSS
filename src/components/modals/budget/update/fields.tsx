import { RHFMonthField, RHFNumberField } from "~/components/common/rhf";

type Props = {};

const Fields = (props: Props) => {
  return (
    <div className="mb-10 space-y-3">
      <RHFMonthField name="month" label="월" disabled />
      <RHFNumberField name="amount" label="금액" />
    </div>
  );
};

export default Fields;
