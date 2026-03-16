import { getSessionUser } from "@/lib/auth";
import { getProjectsByClient } from "@/lib/db";
import Link from "next/link";

const statusLabel: Record<string, string> = {
  planning: "Planning",
  in_progress: "In uitvoering",
  review: "Review",
  completed: "Afgerond",
};

const statusColor: Record<string, string> = {
  planning: "bg-slate-100 text-slate-600",
  in_progress: "bg-orange-100 text-orange-700",
  review: "bg-yellow-100 text-yellow-700",
  completed: "bg-green-100 text-green-700",
};

const statusStep: Record<string, number> = {
  planning: 1, in_progress: 2, review: 3, completed: 4,
};

export default async function ClientProjectsPage() {
  const session = await getSessionUser();
  if (!session) return null;

  const projects = await getProjectsByClient(session.id);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Mijn Projecten</h1>
        <p className="text-slate-500 text-sm mt-1">{projects.length} project(en)</p>
      </div>

      {projects.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-slate-400">Nog geen projecten.</p>
          <p className="text-slate-400 text-sm mt-1">Neem contact op met uw bureau.</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {projects.map((p) => (
            <Link key={p.id} href={`/client/projects/${p.id}`}>
              <div className="card hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="font-semibold text-slate-900 text-lg">{p.name}</h2>
                    {p.description && (
                      <p className="text-slate-500 text-sm mt-1">{p.description}</p>
                    )}
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColor[p.status]}`}>
                    {statusLabel[p.status]}
                  </span>
                </div>

                {/* Progress bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    {["Planning", "In uitvoering", "Review", "Afgerond"].map((s, i) => (
                      <span key={i} className={statusStep[p.status] > i ? "text-orange-600 font-medium" : ""}>
                        {s}
                      </span>
                    ))}
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-orange-500 rounded-full transition-all"
                      style={{ width: `${(statusStep[p.status] / 4) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-6 text-sm text-slate-500">
                  {p.website_url && (
                    <span className="flex items-center gap-1 text-orange-600">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      Website bekijken
                    </span>
                  )}
                  {p.deadline && (
                    <span>Deadline: {new Date(p.deadline).toLocaleDateString("nl-NL")}</span>
                  )}
                  {p.start_date && (
                    <span>Start: {new Date(p.start_date).toLocaleDateString("nl-NL")}</span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
