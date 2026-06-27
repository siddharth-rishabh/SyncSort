import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle } from "lucide-react";

import { getReviewQueue } from "../api/emails.js";
import PageHeader from "../components/layout/PageHeader.jsx";
import LoadingState from "../components/common/LoadingState.jsx";
import ErrorState from "../components/common/ErrorState.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import StatusStamp from "../components/common/StatusStamp.jsx";

export default function ReviewQueue() {
  const navigate = useNavigate();

  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getReviewQueue();

      setEmails(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load review queue."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <LoadingState label="Loading review queue" />
    );
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={load}
      />
    );
  }

  const highRisk = emails.filter(
    (e) => e.analysis.score >= 60
  ).length;

  const mediumRisk = emails.filter(
    (e) =>
      e.analysis.score >= 30 &&
      e.analysis.score < 60
  ).length;

  return (
    <div className="animate-fadeIn">
      <PageHeader
        eyebrow="Review Queue"
        title="Needs Human Review"
        description="These emails are not safe enough to delete automatically."
      />

      {emails.length === 0 ? (
        <EmptyState
          icon={AlertCircle}
          title="Review queue empty"
          description="No emails currently need manual review."
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3 mb-6">
            <div className="rounded-lg border border-ink/10 bg-white/60 p-4">
              <div className="text-xs text-ink/50">
                Review Emails
              </div>

              <div className="text-2xl font-bold">
                {emails.length}
              </div>
            </div>

            <div className="rounded-lg border border-ink/10 bg-white/60 p-4">
              <div className="text-xs text-ink/50">
                High Risk
              </div>

              <div className="text-2xl font-bold text-stamp-red">
                {highRisk}
              </div>
            </div>

            <div className="rounded-lg border border-ink/10 bg-white/60 p-4">
              <div className="text-xs text-ink/50">
                Medium Risk
              </div>

              <div className="text-2xl font-bold text-stamp-amber">
                {mediumRisk}
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-ink/10 bg-white/60 shadow-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wider text-ink/40 font-mono border-b border-ink/10">
                    <th className="px-4 py-3">
                      Subject
                    </th>

                    <th className="px-4 py-3">
                      Sender
                    </th>

                    <th className="px-4 py-3 hidden md:table-cell">
                      Reason
                    </th>

                    <th className="px-4 py-3 text-right">
                      Score
                    </th>

                    <th className="px-4 py-3 text-right">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {emails.map((email) => (
                    <tr
                      key={email._id}
                      onClick={() =>
                        navigate(
                          `/emails/${email._id}`
                        )
                      }
                      className="border-b border-ink/5 last:border-0 hover:bg-ink/[0.03] transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-3 max-w-[320px] truncate">
                        {email.subject ||
                          "(no subject)"}
                      </td>

                      <td className="px-4 py-3 text-ink/60">
                        {email.sender}
                      </td>

                      <td className="px-4 py-3 hidden md:table-cell text-xs text-ink/55">
                        {email.analysis.reasons?.[0]
                          ?.type || "-"}
                      </td>

                      <td className="px-4 py-3 text-right font-mono">
                        {email.analysis.score}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <StatusStamp
                          status={
                            email.analysis.status
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}