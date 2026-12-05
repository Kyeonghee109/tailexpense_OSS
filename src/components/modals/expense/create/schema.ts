import { z } from "zod";

export const Schema = z
  .object({
    title: z.string().default("").optional(),
    amount: z
      .number()
      .int("금액은 정수로 입력해 주세요")
      .nonnegative("금액은 0 이상이어야 해요"),
    category: z.string().nullable().default(null),
    date: z.date({ message: "올바른 날짜를 선택해 주세요" }),
    isRecurring: z.boolean().default(false),
    frequency: z.enum(["DAILY", "WEEKLY", "MONTHLY", "YEARLY"]).default("MONTHLY"),
    endDate: z.date().nullable().optional(),
  })
  .refine((v) => !v.isRecurring || !v.endDate || v.endDate >= v.date, {
    message: "종료일은 시작일과 같거나 이후여야 해요",
    path: ["endDate"],
  });

export type SchemaType = z.infer<typeof Schema>;
