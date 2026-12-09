import { useState } from "react";
import { toast } from "sonner";
import { seedData } from "~/db/seed";
import { refreshAllData } from "~/db/services/backup";
import { Button } from "../ui/button";

// 발표 시연용: 배포(Vercel) 환경에서도 예시 데이터 버튼을 보여준다.
// 시연이 끝나면 Vercel 환경 변수에 VITE_SHOW_SEED=false 를 넣고 재배포하면 다시 개발 환경에서만 보인다.
const SHOW_SEED_BUTTON =
  import.meta.env.DEV || import.meta.env.VITE_SHOW_SEED !== "false";

type Props = {};

const SeedData = (_props: Props) => {
  const [isLoading, setIsLoading] = useState(false);

  const onSeed = async () => {
    if (!window.confirm("기존 데이터를 모두 지우고 예시 데이터로 채울까요?")) return;
    setIsLoading(true);
    const toastId = toast.loading("예시 데이터를 추가하는 중...");
    try {
      await seedData();
      // 화면의 목록·차트가 바로 다시 불러와지도록 캐시를 갱신한다
      await refreshAllData();

      toast.success("예시 데이터로 채웠어요", { id: toastId });
    } catch (error) {
      console.log({ error });

      toast.error("예시 데이터 추가에 실패했어요", { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  if (SHOW_SEED_BUTTON) {
    return (
      <Button className="mt-20" onClick={onSeed} disabled={isLoading}>
        예시 데이터
      </Button>
    );
  }

  return null;
};

export default SeedData;
