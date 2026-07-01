"use client";

import { useEffect, useState } from "react";
import {
  maxJobPostingCompanyCharacters,
  maxJobPostingTextCharacters,
  maxJobPostingTitleCharacters,
  minJobPostingTextCharacters,
} from "@kariyer-ai/domain";

type JobPostingPreview = {
  id: string;
  title: string | null;
  company: string | null;
  sourceUrl: string | null;
  rawText: string;
  extractedRequirements: JobRequirementsPreview | null;
  createdAt: string;
};

type JobRequirementsPreview = {
  roleTitle: string;
  seniority: string;
  mustHaveSkills: Array<{ name: string; evidence: string; importance: "required" }>;
  niceToHaveSkills: Array<{ name: string; evidence: string; importance: "preferred" }>;
  responsibilities: Array<{ title: string; evidence: string }>;
  keywords: string[];
  assumptions: string[];
};

type JobMatchPreview = {
  id: string;
  matchScore: number | null;
  result: {
    matchScore: number;
    summary: string;
    matchedSkills: Array<{ skill: string; cvEvidence: string; jobEvidence: string }>;
    missingSkills: Array<{
      skill: string;
      severity: "low" | "medium" | "high";
      jobEvidence: string;
      recommendation: string;
    }>;
    suggestedCvBullets: Array<{
      after: string;
      reason: string;
      basedOnCvEvidence: string;
    }>;
    nextActions: string[];
    assumptions: string[];
  };
};

type JobsState =
  | { status: "loading"; jobPostings: JobPostingPreview[]; message?: string; match?: JobMatchPreview }
  | { status: "ready"; jobPostings: JobPostingPreview[]; message?: string; match?: JobMatchPreview }
  | { status: "submitting"; jobPostings: JobPostingPreview[]; message?: string; match?: JobMatchPreview }
  | { status: "error"; jobPostings: JobPostingPreview[]; message: string; match?: JobMatchPreview };

type JobsListResponse = {
  jobPostings: JobPostingPreview[];
};

type JobCreateResponse = {
  status: "created";
  jobPosting: JobPostingPreview;
};

type RequirementsResponse = {
  status: "created";
  jobPosting: JobPostingPreview;
  requirements: JobRequirementsPreview;
};

type MatchResponse = {
  status: "created";
  analysis: JobMatchPreview;
};

function getJobDisplayTitle(jobPosting: JobPostingPreview): string {
  return jobPosting.title ?? "Basliksiz ilan";
}

function getJobMeta(jobPosting: JobPostingPreview): string {
  const company = jobPosting.company ?? "Sirket belirtilmedi";
  const date = new Intl.DateTimeFormat("tr-TR", {
    dateStyle: "medium",
  }).format(new Date(jobPosting.createdAt));

  return `${company} - ${date}`;
}

function getSeverityLabel(severity: "low" | "medium" | "high"): string {
  if (severity === "high") {
    return "Yuksek oncelik";
  }

  if (severity === "medium") {
    return "Orta oncelik";
  }

  return "Dusuk oncelik";
}

export function JobPostingForm() {
  const [state, setState] = useState<JobsState>({
    status: "loading",
    jobPostings: [],
    message: "Kayitli ilanlar yukleniyor.",
  });

  useEffect(() => {
    let isMounted = true;

    async function loadJobPostings() {
      try {
        const response = await fetch("/api/jobs");

        if (!response.ok) {
          if (isMounted) {
            setState({
              status: "error",
              jobPostings: [],
              message: "Kayitli ilanlari gormek icin oturum acmalisin.",
            });
          }
          return;
        }

        const payload = (await response.json()) as JobsListResponse;

        if (isMounted) {
          setState({
            status: "ready",
            jobPostings: payload.jobPostings,
          });
        }
      } catch {
        if (isMounted) {
          setState({
            status: "error",
            jobPostings: [],
            message: "Ilanlar yuklenirken beklenmeyen bir hata olustu.",
          });
        }
      }
    }

    void loadJobPostings();

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    setState((current) => ({
      ...current,
      status: "submitting",
      message: "Ilan kaydediliyor.",
    }));

    try {
      const response = await fetch("/api/jobs", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: formData.get("title"),
          company: formData.get("company"),
          sourceUrl: formData.get("sourceUrl"),
          rawText: formData.get("rawText"),
        }),
      });

      if (!response.ok) {
        const payload = (await response.json()) as { message?: string };
        setState((current) => ({
          status: "error",
          jobPostings: current.jobPostings,
          message: payload.message ?? "Ilan kaydedilemedi. Metni ve alanlari kontrol et.",
        }));
        return;
      }

      const payload = (await response.json()) as JobCreateResponse;
      form.reset();

      setState((current) => ({
        status: "ready",
        jobPostings: [payload.jobPosting, ...current.jobPostings],
        message: "Ilan kaydedildi. CV-ilan eslesme analizi sonraki adimda bu kaydi kullanacak.",
      }));
    } catch {
      setState((current) => ({
        status: "error",
        jobPostings: current.jobPostings,
        message: "Ilan kaydi sirasinda beklenmeyen bir hata olustu.",
      }));
    }
  }

  async function handleExtractRequirements(jobPostingId: string) {
    setState((current) => ({
      ...current,
      status: "submitting",
      message: "Ilan gereksinimleri cikariliyor.",
    }));

    try {
      const response = await fetch("/api/jobs/requirements", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jobPostingId,
          language: "tr",
        }),
      });

      if (!response.ok) {
        setState((current) => ({
          status: "error",
          jobPostings: current.jobPostings,
          message: "Ilan gereksinimleri cikarilamadi. Daha sonra tekrar dene.",
        }));
        return;
      }

      const payload = (await response.json()) as RequirementsResponse;

      setState((current) => ({
        status: "ready",
        jobPostings: current.jobPostings.map((jobPosting) =>
          jobPosting.id === payload.jobPosting.id ? payload.jobPosting : jobPosting,
        ),
        message: "Ilan gereksinimleri structured output olarak kaydedildi.",
      }));
    } catch {
      setState((current) => ({
        status: "error",
        jobPostings: current.jobPostings,
        message: "Gereksinim analizi sirasinda beklenmeyen bir hata olustu.",
      }));
    }
  }

  async function handleMatchSubmit(event: React.FormEvent<HTMLFormElement>, jobPostingId: string) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const cvVersionId = formData.get("cvVersionId");

    setState((current) => ({
      ...current,
      status: "submitting",
      message: "CV ve ilan eslesmesi analiz ediliyor.",
    }));

    try {
      const response = await fetch("/api/jobs/match", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cvVersionId,
          jobPostingId,
          language: "tr",
        }),
      });

      if (!response.ok) {
        setState((current) => ({
          status: "error",
          jobPostings: current.jobPostings,
          match: current.match,
          message: "Match analizi baslatilamadi. CV version id ve ilan erisimini kontrol et.",
        }));
        return;
      }

      const payload = (await response.json()) as MatchResponse;

      setState((current) => ({
        status: "ready",
        jobPostings: current.jobPostings,
        match: payload.analysis,
        message: "CV-ilan match analizi tamamlandi.",
      }));
    } catch {
      setState((current) => ({
        status: "error",
        jobPostings: current.jobPostings,
        match: current.match,
        message: "Match analizi sirasinda beklenmeyen bir hata olustu.",
      }));
    }
  }

  return (
    <div className="grid gap-6">
      <section className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-6">
        <div>
          <h2 className="text-xl font-semibold">Ilan ekle</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
            Ilan metnini kaydet; KariyerAI sonraki adimda CV ile gereksinim bosluklarini bu
            kayit uzerinden eslestirecek.
          </p>
        </div>

        <form className="mt-6 grid gap-5" onSubmit={handleSubmit}>
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium" htmlFor="title">
                Rol basligi
              </label>
              <input
                className="mt-2 block min-h-11 w-full rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm"
                id="title"
                maxLength={maxJobPostingTitleCharacters}
                name="title"
                placeholder="Junior Backend Developer"
                type="text"
              />
            </div>

            <div>
              <label className="block text-sm font-medium" htmlFor="company">
                Sirket
              </label>
              <input
                className="mt-2 block min-h-11 w-full rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm"
                id="company"
                maxLength={maxJobPostingCompanyCharacters}
                name="company"
                placeholder="Sirket adi"
                type="text"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium" htmlFor="sourceUrl">
              Kaynak URL
            </label>
            <input
              className="mt-2 block min-h-11 w-full rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm"
              id="sourceUrl"
              name="sourceUrl"
              placeholder="https://..."
              type="url"
            />
            <p className="mt-2 text-xs text-[var(--muted)]">Sadece HTTPS linkleri kabul edilir.</p>
          </div>

          <div>
            <label className="block text-sm font-medium" htmlFor="rawText">
              Ilan metni
            </label>
            <textarea
              className="mt-2 min-h-56 w-full rounded-md border border-[var(--border)] bg-white px-3 py-3 text-sm"
              id="rawText"
              maxLength={maxJobPostingTextCharacters}
              minLength={minJobPostingTextCharacters}
              name="rawText"
              placeholder="Sorumluluklar, gereksinimler, teknoloji stack'i ve seviye beklentilerini buraya yapistir."
              required
            />
            <p className="mt-2 text-xs text-[var(--muted)]">
              En az {minJobPostingTextCharacters}, en fazla {maxJobPostingTextCharacters} karakter.
            </p>
          </div>

          <button
            className="inline-flex min-h-11 w-fit items-center rounded-md bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
            disabled={state.status === "submitting"}
            type="submit"
          >
            {state.status === "submitting" ? "Kaydediliyor" : "Ilani kaydet"}
          </button>

          {state.message ? (
            <p
              className={
                state.status === "error"
                  ? "rounded-md border border-[#f3c78a] bg-[#fff8ed] px-4 py-3 text-sm text-[#7a4b13]"
                  : "rounded-md border border-[#a7e3c4] bg-[#eefbf4] px-4 py-3 text-sm text-[#17633a]"
              }
            >
              {state.message}
            </p>
          ) : null}
        </form>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold">Kayitli ilanlar</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Son kayitlar burada gorunur; match analysis eklendiginde bu listeden secim yapilacak.
          </p>
        </div>

        {state.status === "loading" ? (
          <p className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--muted)]">
            Kayitli ilanlar yukleniyor.
          </p>
        ) : null}

        {state.status !== "loading" && state.jobPostings.length === 0 ? (
          <p className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--muted)]">
            Henuz ilan eklenmedi. Ilk ilani kaydederek CV eslesme akisini hazirlayabilirsin.
          </p>
        ) : null}

        {state.jobPostings.length > 0 ? (
          <div className="grid gap-3">
            {state.jobPostings.map((jobPosting) => (
              <article
                className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-4"
                key={jobPosting.id}
              >
                <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
                  <div>
                    <h3 className="font-semibold">{getJobDisplayTitle(jobPosting)}</h3>
                    <p className="mt-1 text-sm text-[var(--muted)]">{getJobMeta(jobPosting)}</p>
                  </div>
                  {jobPosting.sourceUrl ? (
                    <a
                      className="text-sm font-semibold text-[var(--primary)] underline-offset-4 hover:underline"
                      href={jobPosting.sourceUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      Kaynagi ac
                    </a>
                  ) : null}
                </div>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-[var(--muted)]">
                  {jobPosting.rawText}
                </p>
                <div className="mt-4">
                  <button
                    className="inline-flex min-h-11 items-center rounded-md border border-[var(--primary)] px-4 py-2 text-sm font-semibold text-[var(--primary)] disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={state.status === "submitting"}
                    onClick={() => void handleExtractRequirements(jobPosting.id)}
                    type="button"
                  >
                    {jobPosting.extractedRequirements ? "Gereksinimleri yenile" : "Gereksinimleri cikar"}
                  </button>
                </div>
                {jobPosting.extractedRequirements ? (
                  <section className="mt-4 rounded-md border border-[var(--border)] bg-white p-4">
                    <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
                      <h4 className="font-semibold">{jobPosting.extractedRequirements.roleTitle}</h4>
                      <span className="text-sm font-semibold text-[var(--primary)]">
                        {jobPosting.extractedRequirements.seniority}
                      </span>
                    </div>

                    <div className="mt-4 grid gap-4 md:grid-cols-2">
                      <div>
                        <h5 className="text-sm font-semibold">Zorunlu beceriler</h5>
                        <ul className="mt-2 space-y-2 text-sm">
                          {jobPosting.extractedRequirements.mustHaveSkills.slice(0, 5).map((skill) => (
                            <li className="rounded-md bg-[#f4f7fb] px-3 py-2" key={skill.name}>
                              <span className="font-medium">{skill.name}</span>
                              <span className="mt-1 block text-xs leading-5 text-[var(--muted)]">
                                {skill.evidence}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h5 className="text-sm font-semibold">Tercih sebebi</h5>
                        {jobPosting.extractedRequirements.niceToHaveSkills.length > 0 ? (
                          <ul className="mt-2 space-y-2 text-sm">
                            {jobPosting.extractedRequirements.niceToHaveSkills.slice(0, 5).map((skill) => (
                              <li className="rounded-md bg-[#f4f7fb] px-3 py-2" key={skill.name}>
                                <span className="font-medium">{skill.name}</span>
                                <span className="mt-1 block text-xs leading-5 text-[var(--muted)]">
                                  {skill.evidence}
                                </span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="mt-2 rounded-md bg-[#f4f7fb] px-3 py-2 text-sm text-[var(--muted)]">
                            Ilan metninde net tercih sebebi sinyali bulunmadi.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4">
                      <h5 className="text-sm font-semibold">Ana sorumluluk</h5>
                      <p className="mt-2 rounded-md bg-[#f4f7fb] px-3 py-2 text-sm leading-6 text-[var(--muted)]">
                        {jobPosting.extractedRequirements.responsibilities[0]?.title}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {jobPosting.extractedRequirements.keywords.slice(0, 10).map((keyword) => (
                        <span
                          className="rounded-md border border-[var(--border)] bg-[#f4f7fb] px-2 py-1 text-xs font-medium"
                          key={keyword}
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </section>
                ) : null}
                <form
                  className="mt-4 rounded-md border border-[var(--border)] bg-white p-4"
                  onSubmit={(event) => void handleMatchSubmit(event, jobPosting.id)}
                >
                  <label className="block text-sm font-medium" htmlFor={`cvVersionId-${jobPosting.id}`}>
                    CV version id
                  </label>
                  <div className="mt-2 grid gap-3 md:grid-cols-[1fr_auto]">
                    <input
                      className="block min-h-11 w-full rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm"
                      id={`cvVersionId-${jobPosting.id}`}
                      name="cvVersionId"
                      placeholder="CV sayfasindaki kayitli version id"
                      required
                      type="text"
                    />
                    <button
                      className="inline-flex min-h-11 items-center justify-center rounded-md bg-[var(--primary)] px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
                      disabled={state.status === "submitting"}
                      type="submit"
                    >
                      Match analizi baslat
                    </button>
                  </div>
                </form>
              </article>
            ))}
          </div>
        ) : null}

        {"match" in state && state.match ? (
          <section className="mt-6 rounded-md border border-[var(--border)] bg-[var(--surface)] p-5">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <h2 className="text-lg font-semibold">Son match analizi</h2>
              <span className="text-sm font-semibold text-[var(--primary)]">
                Skor: {state.match.matchScore}
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{state.match.result.summary}</p>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <section className="rounded-md border border-[var(--border)] bg-white p-4">
                <h3 className="text-sm font-semibold">Eslesen beceriler ve kanit</h3>
                {state.match.result.matchedSkills.length > 0 ? (
                  <ul className="mt-3 space-y-3 text-sm">
                    {state.match.result.matchedSkills.slice(0, 5).map((skill) => (
                      <li className="rounded-md bg-[#f4f7fb] px-3 py-3" key={skill.skill}>
                        <span className="font-semibold">{skill.skill}</span>
                        <span className="mt-2 block text-xs font-medium text-[var(--muted)]">CV kaniti</span>
                        <span className="mt-1 block text-xs leading-5 text-[var(--muted)]">
                          {skill.cvEvidence}
                        </span>
                        <span className="mt-2 block text-xs font-medium text-[var(--muted)]">Ilan kaniti</span>
                        <span className="mt-1 block text-xs leading-5 text-[var(--muted)]">
                          {skill.jobEvidence}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 rounded-md bg-[#f4f7fb] px-3 py-2 text-sm text-[var(--muted)]">
                    Bu mock analizde net eslesen beceri bulunmadi.
                  </p>
                )}
              </section>

              <section className="rounded-md border border-[var(--border)] bg-white p-4">
                <h3 className="text-sm font-semibold">Eksik beceriler</h3>
                {state.match.result.missingSkills.length > 0 ? (
                  <ul className="mt-3 space-y-3 text-sm">
                    {state.match.result.missingSkills.slice(0, 5).map((skill) => (
                      <li className="rounded-md bg-[#fff8ed] px-3 py-3" key={skill.skill}>
                        <div className="flex flex-col gap-1 md:flex-row md:items-center md:justify-between">
                          <span className="font-semibold">{skill.skill}</span>
                          <span className="text-xs font-semibold text-[#7a4b13]">
                            {getSeverityLabel(skill.severity)}
                          </span>
                        </div>
                        <span className="mt-2 block text-xs font-medium text-[var(--muted)]">Ilan kaniti</span>
                        <span className="mt-1 block text-xs leading-5 text-[var(--muted)]">
                          {skill.jobEvidence}
                        </span>
                        <span className="mt-2 block text-xs font-medium text-[var(--muted)]">Oneri</span>
                        <span className="mt-1 block text-xs leading-5 text-[var(--muted)]">
                          {skill.recommendation}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 rounded-md bg-[#eefbf4] px-3 py-2 text-sm text-[#17633a]">
                    Ilk bakista kritik eksik beceri sinyali bulunmadi.
                  </p>
                )}
              </section>
            </div>

            <section className="mt-4 rounded-md border border-[var(--border)] bg-white p-4">
              <h3 className="text-sm font-semibold">Onerilen CV metni</h3>
              {state.match.result.suggestedCvBullets.length > 0 ? (
                <ul className="mt-3 space-y-3 text-sm">
                  {state.match.result.suggestedCvBullets.map((bullet) => (
                    <li className="rounded-md bg-[#f4f7fb] px-3 py-3" key={bullet.after}>
                      <p className="leading-6">{bullet.after}</p>
                      <span className="mt-2 block text-xs font-medium text-[var(--muted)]">Neden</span>
                      <span className="mt-1 block text-xs leading-5 text-[var(--muted)]">{bullet.reason}</span>
                      <span className="mt-2 block text-xs font-medium text-[var(--muted)]">Dayandigi CV kaniti</span>
                      <span className="mt-1 block text-xs leading-5 text-[var(--muted)]">
                        {bullet.basedOnCvEvidence}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 rounded-md bg-[#f4f7fb] px-3 py-2 text-sm text-[var(--muted)]">
                  CV&apos;de ilana gore yeniden yazilabilecek yeterli kanit bulunmadi.
                </p>
              )}
            </section>

            <ul className="mt-4 space-y-2 text-sm">
              {state.match.result.nextActions.slice(0, 3).map((action) => (
                <li className="rounded-md bg-[#f4f7fb] px-3 py-2" key={action}>
                  {action}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </section>
    </div>
  );
}
