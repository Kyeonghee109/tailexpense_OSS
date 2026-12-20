export const months = [
  { month: "1월", index: 1 },
  { month: "2월", index: 2 },
  { month: "3월", index: 3 },
  { month: "4월", index: 4 },
  { month: "5월", index: 5 },
  { month: "6월", index: 6 },
  { month: "7월", index: 7 },
  { month: "8월", index: 8 },
  { month: "9월", index: 9 },
  { month: "10월", index: 10 },
  { month: "11월", index: 11 },
  { month: "12월", index: 12 },
];

export function* yearGenerator(startYear: number) {
  // 내년 예산도 미리 만들 수 있도록 다음 해까지 보여준다
  const lastYear = new Date().getFullYear() + 1;
  for (let year = startYear; year <= lastYear; year++) {
    yield year;
  }
}
