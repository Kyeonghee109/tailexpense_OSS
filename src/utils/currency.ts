export function formatCurrency(
  value: number,
  currency: string | null,
  options?: Intl.NumberFormatOptions
) {
  if (typeof value !== "number") {
    value = 0;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency || "USD",
    currencyDisplay: "narrowSymbol",
    // 가계부 금액은 원 단위 정수로 다루므로 소수점 이하를 표시하지 않는다
    // (USD 등 소수 통화를 골라도 1,000.00 이 아니라 1,000 으로 표시)
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
    ...options,
  }).format(value);
}
