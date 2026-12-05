import { AGE_GROUP_OPTIONS } from "~/api/kosis-household-api";
import {
  RHFComboField,
  RHFSelectField,
  RHFTextField,
} from "~/components/common/rhf";
import { Label } from "~/components/ui/label";
import countries from "~/data/countries.json";

type Props = {};

const Fields = (props: Props) => {
  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center gap-y-2 gap-x-2 mb-4 sm:mb-3">
        <Label className="inline-block font-normal min-w-[110px]">이름: </Label>
        <RHFTextField name="name" className="flex-1" />
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-y-2 gap-x-2 mb-4 sm:mb-5">
        <Label className="inline-block font-normal min-w-[110px]">
          통화:{" "}
        </Label>
        <RHFComboField
          options={countries
            .filter((item) => typeof item.currency === "string")
            .reduce(
              (prev, curr) =>
                prev.includes(curr.currency) ? prev : [...prev, curr.currency],
              [] as string[]
            )
            .map((item) => ({ label: item, value: item }))}
          name="currency"
          placeholder="통화 선택"
          emptyPlaceholder="통화를 찾을 수 없어요"
          queryPlaceholder="통화 검색"
        />
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-y-2 gap-x-2 mb-4 sm:mb-5">
        <Label className="inline-block font-normal min-w-[110px]">
          연령대:{" "}
        </Label>
        <div className="flex-1">
          <RHFSelectField
            name="ageGroup"
            placeholder="연령대 선택"
            options={AGE_GROUP_OPTIONS.map((g) => ({
              label: g.label,
              value: g.code,
            }))}
          />
        </div>
      </div>
    </>
  );
};

export default Fields;
