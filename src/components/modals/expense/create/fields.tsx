import { useFormContext } from "react-hook-form";
import {
  RHFCheckboxField,
  RHFDateField,
  RHFNumberField,
  RHFSelectField,
  RHFTextField,
} from "~/components/common/rhf";
import { frequencyOptions } from "~/components/modals/recurring/frequency";
import CategoryField from "../common/category-field";

type Props = {
  /** 반복 지출 전용 모드: 체크박스 없이 반복 설정만 보여준다 */
  recurringOnly?: boolean;
};

const Fields = ({ recurringOnly }: Props) => {
  const { watch } = useFormContext();
  const isRecurring = watch("isRecurring");

  return (
    <div className="mb-10 space-y-3">
      <RHFTextField name="title" label="내용" />
      <RHFNumberField name="amount" label="금액" />
      <CategoryField />
      <RHFDateField
        name="date"
        label={isRecurring ? "시작일" : "날짜"}
      />
      {!recurringOnly && (
        <RHFCheckboxField
          name="isRecurring"
          label="반복 지출로 등록"
          description="정해진 주기마다 이 지출을 자동으로 기록해요."
        />
      )}
      {isRecurring && (
        <div className="space-y-3 rounded-md border p-3">
          <RHFSelectField
            name="frequency"
            label="반복 주기"
            options={frequencyOptions}
          />
          <RHFDateField
            name="endDate"
            label="종료일 (선택)"
            description="비워두면 계속 반복돼요."
          />
        </div>
      )}
    </div>
  );
};

export default Fields;
