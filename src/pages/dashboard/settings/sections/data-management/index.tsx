import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "~/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardTitle,
  CardHeader,
} from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import {
  exportCSV,
  exportJSON,
  exportPDF,
  importFile,
} from "~/db/services/backup";

type Props = {};

type ExportKind = "CSV" | "JSON" | "PDF";

const exporters: Record<ExportKind, () => Promise<number>> = {
  CSV: exportCSV,
  JSON: exportJSON,
  PDF: exportPDF,
};

// 기기·브라우저마다 CSV의 파일 형식(MIME)을 다르게 인식해 선택이 막히는 경우가 있어
// 흔히 쓰이는 형식을 모두 허용한다. 잘못된 파일은 importFile에서 오류 메시지로 걸러진다.
const IMPORT_ACCEPT = [
  ".json",
  ".csv",
  "application/json",
  "text/csv",
  "text/comma-separated-values",
  "application/csv",
  "application/vnd.ms-excel",
  "text/plain",
].join(",");

const DataManagementSection = (_props: Props) => {
  const [busy, setBusy] = useState<ExportKind | "IMPORT" | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const onExport = async (kind: ExportKind) => {
    setBusy(kind);
    try {
      const count = await exporters[kind]();
      if (kind === "PDF") {
        toast.success("인쇄 창에서 'PDF로 저장'을 선택하세요");
      } else {
        toast.success(`${kind} 파일로 내보냈어요 (지출 ${count}건)`);
      }
    } catch (error) {
      console.error(error);
      toast.error(`${kind} 내보내기에 실패했어요`);
    } finally {
      setBusy(null);
    }
  };

  const onImport = async (file?: File) => {
    if (!file) return;
    setBusy("IMPORT");
    const toastId = toast.loading("데이터를 가져오는 중...");
    try {
      const r = await importFile(file);
      toast.success(
        `가져오기 완료: 지출 ${r.expenses}건, 카테고리 ${r.categories}개, 예산 ${r.budgets}개` +
          (r.skipped > 0 ? ` (이미 있는 지출 ${r.skipped}건은 건너뜀)` : ""),
        { id: toastId }
      );
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : "데이터 가져오기에 실패했어요",
        { id: toastId }
      );
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <Card className="max-w-xl w-full shadow-none">
      <CardHeader>
        <CardTitle className="text-base">데이터 관리</CardTitle>
        <CardDescription>
          JSON은 전체 백업·복원용, CSV는 지출 내역 표, PDF는 보고서 인쇄용입니다.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-4 sm:mb-3">
          <Label className="inline-block font-normal min-w-[110px]">
            데이터 내보내기:{" "}
          </Label>
          <div className="flex flex-1 gap-2">
            {(Object.keys(exporters) as ExportKind[]).map((kind) => (
              <Button
                key={kind}
                variant={"outline"}
                size={"sm"}
                className="flex-1"
                disabled={busy !== null}
                onClick={() => onExport(kind)}
              >
                {kind}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-4 sm:mb-3">
          <Label
            htmlFor="data-import"
            className="inline-block font-normal min-w-[110px]"
          >
            데이터 가져오기:{" "}
          </Label>
          <Input
            id="data-import"
            ref={fileRef}
            type="file"
            accept={IMPORT_ACCEPT}
            disabled={busy !== null}
            onChange={(e) => onImport(e.target.files?.[0])}
          />
        </div>
      </CardContent>
    </Card>
  );
};

export default DataManagementSection;
