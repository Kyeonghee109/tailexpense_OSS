import { z } from "zod";

export const Schema = z.object({
  title: z.string().nonempty("내용을 입력해 주세요"),
  amount: z
    .number()
    .int("금액은 정수로 입력해 주세요")
    .nonnegative("금액은 0 이상이어야 해요"),
  category: z.string().nullable().default(null),
  date: z.date({ message: "올바른 날짜를 선택해 주세요" }),
});

export type SchemaType = z.infer<typeof Schema>;
