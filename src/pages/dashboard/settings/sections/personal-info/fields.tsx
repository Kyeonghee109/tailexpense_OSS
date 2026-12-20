import { AGE_GROUP_OPTIONS } from "~/api/kosis-household-api";
import {
  RHFComboField,
  RHFSelectField,
  RHFTextField,
} from "~/components/common/rhf";
import { Label } from "~/components/ui/label";
import countries from "~/data/countries.json";

type Props = {};

// 통화 코드만 보이면 KRW와 KPW(북한)를 헷갈리기 쉬워 나라 이름을 함께 보여주고,
// 한국어 서비스이므로 KRW를 맨 위에 둔다. 나라 이름으로도 검색할 수 있다.
const currencyOptions = (() => {
  const namesByCurrency = new Map<string, string[]>();
  for (const item of countries) {
    if (typeof item.currency !== "string" || !item.currency) continue;
    const names = namesByCurrency.get(item.currency) ?? [];
    names.push(item.name);
    namesByCurrency.set(item.currency, names);
  }
  const options = [...namesByCurrency.entries()].map(([code, names]) => ({
    value: code,
    label:
      code === "KRW"
        ? "KRW · 대한민국 (South Korea)"
        : `${code} · ${names[0]}${names.length > 1 ? ` 외 ${names.length - 1}개국` : ""}`,
    keywords: code === "KRW" ? [...names, "대한민국", "한국"] : names,
  }));
  return [
    ...options.filter((o) => o.value === "KRW"),
    ...options.filter((o) => o.value !== "KRW"),
  ];
})();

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
          options={currencyOptions}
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
