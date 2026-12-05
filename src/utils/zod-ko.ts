import { z } from "zod";

// 스키마에 메시지를 따로 적지 않은 경우 zod 기본 영어 메시지 대신 한국어로 표시
const koErrorMap: z.ZodErrorMap = (issue, ctx) => {
  switch (issue.code) {
    case z.ZodIssueCode.invalid_type:
      if (issue.received === "undefined" || issue.received === "null") {
        return { message: "필수 입력 항목이에요" };
      }
      if (issue.expected === "number") return { message: "숫자를 입력해 주세요" };
      if (issue.expected === "date") return { message: "올바른 날짜를 선택해 주세요" };
      return { message: "올바른 값을 입력해 주세요" };
    case z.ZodIssueCode.invalid_date:
      return { message: "올바른 날짜를 선택해 주세요" };
    case z.ZodIssueCode.too_small:
      return issue.type === "string"
        ? { message: `${issue.minimum}자 이상 입력해 주세요` }
        : { message: `${issue.minimum} 이상이어야 해요` };
    case z.ZodIssueCode.too_big:
      return issue.type === "string"
        ? { message: `${issue.maximum}자 이하로 입력해 주세요` }
        : { message: `${issue.maximum} 이하여야 해요` };
    case z.ZodIssueCode.invalid_enum_value:
      return { message: "목록에서 선택해 주세요" };
    default:
      return { message: ctx.defaultError };
  }
};

z.setErrorMap(koErrorMap);
