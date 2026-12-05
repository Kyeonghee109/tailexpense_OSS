import { useState } from "react";
import { toast } from "sonner";
import { seedData } from "~/db/seed";
import { Button } from "../ui/button";

type Props = {};

const SeedData = (_props: Props) => {
  const [isLoading, setIsLoading] = useState(false);

  const onSeed = async () => {
    setIsLoading(true);
    const toastId = toast.loading("예시 데이터를 추가하는 중...");
    try {
      await seedData();

      toast.success("예시 데이터를 추가했어요", { id: toastId });
    } catch (error) {
      console.log({ error });

      toast.error("예시 데이터 추가에 실패했어요", { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  if (import.meta.env.DEV) {
    return (
      <Button className="mt-20" onClick={onSeed} disabled={isLoading}>
        예시 데이터
      </Button>
    );
  }

  return null;
};

export default SeedData;
