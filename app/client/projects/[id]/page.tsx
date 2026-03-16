import { getSessionUser } from "@/lib/auth";
import { findProjectById } from "@/lib/db";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";

const statusLabel: Record<string, string> = {
  planning: "Planning",
  in_progress: "In uitvoering",
  review: "Review",
  completed: "Afgerond",
};

const statusStep: Record<string, number> = {
  planning: 1, in_progress: 2, review: 3, completed: 4,
};

export default async function ClientProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionUser();
  if (!session) redirect("/");

  const { id } = await params;
  const project = await findProjectById(Number(id));
  if (!project || project.client_id !== session.id) notFound();

  const steps = ["Planning", "In uitvoering", "Review", "Afgerond"];
  const currentStep = statusStep[project.status] ?? 1;

  return (
    <div className="p-8 max-w-3xl">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/client/projects" className="text-slate-400 hover:text-slate-600">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{project.name}</h1>
          <p className="text-slate-500 text-sm">Projectdetails</p>
        </div>
      </div>

      {/* Status timeline */}
      <div className="card mb-6">
        <h2 className="font-semibold text-slate-800 mb-5">Voortgang</h2>
        <div className="relative">
          <div className="absolute top-4 left-0 right-0 h-0.5 bg-slate-200">
            <div
              className="h-full bg-orange-500 transition-all"
              style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
            />
          </div>

          <div className="relative flex justify-between">
            {steps.map((step, i) => {
              const done = i + 1 < currentStep;
              const active = i + 1 === currentStep;
              return (
                <div key={i} className="flex flex-col items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center z-10 border-2 transition-all ${
                      done
                        ? "bg-orange-500 border-orange-500 text-white"
                        : active
                        ? "bg-white border-orange-500 text-orange-600"
                        : "bg-white border-slate-300 text-slate-400"
                    }`}
                  >
                    {done ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <span className="text-xs font-bold">{i + 1}</span>
                    )}
                  </div>
                  <p
                    className={`text-xs mt-2 font-medium ${
                      active ? "text-orange-600" : done ? "text-slate-500" : "text-slate-400"
                    }`}
                  >
                    {step}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Details */}
      <div className="card mb-6">
        <h2 className="font-semibold text-slate-800 mb-4">Details</h2>
        <dl className="space-y-3">
          {project.description && (
            <div>
              <dt className="text-xs text-slate-400 uppercase font-semibold">Beschrijving</dt>
              <dd className="text-slate-700 text-sm mt-1">{project.description}</dd>
            </div>
          )}
          {project.start_date && (
            <div className="flex gap-8">
              <div>
                <dt className="text-xs text-slate-400 uppercase font-semibold">Startdatum</dt>
                <dd className="text-slate-700 text-sm mt-1">
                  {new Date(project.start_date).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" })}
                </dd>
              </div>
              {project.deadline && (
                <div>
                  <dt className="text-xs text-slate-400 uppercase font-semibold">Deadline</dt>
                  <dd className="text-slate-700 text-sm mt-1">
                    {new Date(project.deadline).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" })}
                  </dd>
                </div>
              )}
            </div>
          )}
        </dl>
      </div>

      {/* Website preview */}
      {project.website_url && (
        <div className="card">
          <h2 className="font-semibold text-slate-800 mb-4">Uw Website</h2>
          <div className="rounded-lg overflow-hidden border border-slate-200">
            {/* Browser chrome */}
            <div className="bg-slate-100 px-4 py-2 flex items-center gap-2 border-b border-slate-200">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
              </div>
              <div className="flex-1 bg-white rounded px-3 py-1 text-xs text-slate-500 truncate">
                {project.website_url}
              </div>
              <a
                href={project.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-orange-600 text-xs hover:underline"
              >
                Openen
              </a>
            </div>
            <iframe
              src={project.website_url}
              className="w-full h-96"
              title="Website preview"
              sandbox="allow-scripts allow-same-origin"
            />
          </div>
          <a
            href={project.website_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 btn-primary inline-flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            Website openen in nieuw tabblad
          </a>
        </div>
      )}
    </div>
  );
}
