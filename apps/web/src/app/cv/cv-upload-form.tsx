"use client";

import { useMemo, useState } from "react";
import { allowedCvExtensions, maxCvUploadBytes } from "@kariyer-ai/domain";

type UploadState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; message: string; cvVersionId?: string; analysis?: CvAnalysisPreview }
  | { status: "error"; message: string };

type CvAnalysisPreview = {
  id: string;
  score: number | null;
  result: {
    summary: string;
    nextActions: string[];
  };
};

type UploadResponse = {
  status: "created" | "accepted";
  source?: "text-paste" | "txt-upload";
  cvVersion?: {
    id: string;
    cvDocumentId: string;
    versionNumber: number;
  };
  nextStep?: string;
};

export function CvUploadForm() {
  const [state, setState] = useState<UploadState>({ status: "idle" });
  const accept = useMemo(() => allowedCvExtensions.join(","), []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState({ status: "loading" });

    const formData = new FormData(event.currentTarget);

    try {
      const response = await fetch("/api/cv/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const payload = (await response.json()) as { message?: string };
        setState({
          status: "error",
          message: payload.message ?? "CV yukleme kontrolu basarisiz oldu.",
        });
        return;
      }

      const payload = (await response.json()) as UploadResponse;

      if (payload.status === "created" && payload.cvVersion) {
        setState({
          status: "success",
          message: "CV metni kaydedildi ve ilk surum olusturuldu.",
          cvVersionId: payload.cvVersion.id,
        });
        return;
      }

      setState({
        status: "success",
        message:
          "CV dosyasi guvenlik kontrollerinden gecti. PDF/DOCX extraction ve private storage sonraki adimda eklenecek.",
      });
    } catch {
      setState({
        status: "error",
        message: "CV yuklenirken beklenmeyen bir hata olustu.",
      });
    }
  }

  async function handleAnalyze() {
    if (state.status !== "success" || !state.cvVersionId) {
      return;
    }

    setState({ ...state, message: "CV analizi baslatildi." });

    try {
      const response = await fetch("/api/cv/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cvVersionId: state.cvVersionId,
          language: "tr",
        }),
      });

      if (!response.ok) {
        setState({
          status: "error",
          message: "CV analizi baslatilamadi.",
        });
        return;
      }

      const payload = (await response.json()) as {
        analysis: CvAnalysisPreview;
      };

      setState({
        status: "success",
        message: "Mock CV analizi tamamlandi.",
        cvVersionId: state.cvVersionId,
        analysis: payload.analysis,
      });
    } catch {
      setState({
        status: "error",
        message: "CV analizi sirasinda beklenmeyen bir hata olustu.",
      });
    }
  }

  return (
    <section className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-6">
      <div>
        <h2 className="text-xl font-semibold">CV ekle</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
          PDF, DOCX veya TXT formatinda CV yukle. Dosya once extension, MIME, boyut ve imza
          kontrollerinden gecirilir.
        </p>
      </div>

      <form className="mt-6 grid gap-5" onSubmit={handleSubmit}>
        <div>
          <label className="block text-sm font-medium" htmlFor="cv">
            CV dosyasi
          </label>
          <input
            accept={accept}
            className="mt-2 block w-full rounded-md border border-[var(--border)] bg-white px-3 py-3 text-sm"
            id="cv"
            name="cv"
            required
            type="file"
          />
          <p className="mt-2 text-xs text-[var(--muted)]">
            Maksimum dosya boyutu: {Math.floor(maxCvUploadBytes / 1024 / 1024)} MB.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium" htmlFor="cvText">
            CV metni
          </label>
          <textarea
            className="mt-2 min-h-36 w-full rounded-md border border-[var(--border)] bg-white px-3 py-3 text-sm"
            id="cvText"
            name="cvText"
            placeholder="Sonraki adimda metin olarak CV ekleme bu alanla kaydedilecek."
          />
        </div>

        <button
          className="inline-flex min-h-11 w-fit items-center rounded-md bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          disabled={state.status === "loading"}
          type="submit"
        >
          {state.status === "loading" ? "Kontrol ediliyor" : "CV kontrolu baslat"}
        </button>

        {state.status === "success" ? (
          <p className="rounded-md border border-[#a7e3c4] bg-[#eefbf4] px-4 py-3 text-sm text-[#17633a]">
            {state.message}
            {state.cvVersionId ? (
              <span className="mt-1 block text-xs">CV version: {state.cvVersionId}</span>
            ) : null}
          </p>
        ) : null}

        {state.status === "success" && state.cvVersionId ? (
          <button
            className="inline-flex min-h-11 w-fit items-center rounded-md border border-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-60"
            onClick={handleAnalyze}
            type="button"
          >
            Mock analiz baslat
          </button>
        ) : null}

        {state.status === "success" && state.analysis ? (
          <section className="rounded-md border border-[var(--border)] bg-white p-5">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <h3 className="text-lg font-semibold">Analiz sonucu</h3>
              <span className="text-sm font-semibold text-[var(--primary)]">
                Skor: {state.analysis.score}
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{state.analysis.result.summary}</p>
            <ul className="mt-4 space-y-2 text-sm">
              {state.analysis.result.nextActions.slice(0, 3).map((action) => (
                <li className="rounded-md bg-[#f4f7fb] px-3 py-2" key={action}>
                  {action}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {state.status === "error" ? (
          <p className="rounded-md border border-[#f3c78a] bg-[#fff8ed] px-4 py-3 text-sm text-[#7a4b13]">
            {state.message}
          </p>
        ) : null}
      </form>
    </section>
  );
}
