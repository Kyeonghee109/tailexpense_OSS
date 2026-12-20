import { z } from "zod";

export const Schema = z.object({
  name: z
    .string()
    .trim()
    .nonempty("이름을 입력해 주세요")
    .max(20, "이름은 20자 이하로 입력해 주세요"),
  color: z
    .string()
    .nonempty("색상을 선택해 주세요")
    .regex(
      /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/,
      "올바른 색상 코드를 입력해 주세요 (예: #fff, #ffffff)"
    ),
});

export type SchemaType = z.infer<typeof Schema>;
