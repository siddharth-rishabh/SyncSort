import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { RefreshCw, Inbox, Archive, Trash2, ChevronRight } from "lucide-react";
import {
  getDashboard,
  getDashboardDb,
  firstSync,
  syncNew,
} from "../api/dashboard.js";
import { useToast } from "../context/ToastContext.jsx";
import PageHeader from "../components/layout/PageHeader.jsx";
import StatCard from "../components/common/StatCard.jsx";
import StatusStamp from "../components/common/StatusStamp.jsx";
import LoadingState from "../components/common/LoadingState.jsx";
import ErrorState from "../components/common/ErrorState.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import CleanupDonutChart from "../components/charts/CleanupDonutChart.jsx";
import CategoryPieChart from "../components/charts/CategoryPieChart.jsx";
import TopSendersBarChart from "../components/charts/TopSendersBarChart.jsx";

export default function Dashboard() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [syncing, setSyncing] = useState(null); // 'first' | 'new' | null

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dash, dashDb] = await Promise.all([
        getDashboard(),
        getDashboardDb(),
      ]);
      setData(dash);
      setCategories(dashDb.categories || {});
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not load your dashboard. Is the backend running?",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSync = async (type) => {
    setSyncing(type);
    try {
      if (type === "first") {
        const res = await firstSync();
        showToast(
          `First sync complete — ${res.emailsSaved} emails saved.`,
          "success",
        );
      } else {
        const res = await syncNew();
        showToast(
          `Sync complete — ${res.newEmails ?? 0} new emails.`,
          "success",
        );
      }
      await load();
    } catch (err) {
      showToast(
        err.response?.data?.error || "Sync failed. Please try again.",
        "error",
      );
    } finally {
      setSyncing(null);
    }
  };

  if (loading) return <LoadingState label="Loading dashboard" />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const hasEmails = (data?.stats?.totalEmails || 0) > 0;

  return (
    <div className="animate-fadeIn">
      <PageHeader
        eyebrow="Inbox overview"
        title="Dashboard"
        description="A snapshot of what's in your inbox and how much of it is worth keeping."
        actions={
          <>
            <button
              onClick={() => handleSync("new")}
              disabled={syncing !== null}
              className="inline-flex items-center gap-1.5 rounded-md border border-ink/15 bg-white px-3.5 py-2 text-sm font-medium text-ink hover:border-stamp-blue hover:text-stamp-blue transition-colors disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={syncing === "new" ? "animate-spin" : ""}
              />
              Sync new
            </button>
            <button
              onClick={() => handleSync("first")}
              disabled={syncing !== null}
              className="inline-flex items-center gap-1.5 rounded-md bg-stamp-blue px-3.5 py-2 text-sm font-semibold text-paper hover:bg-stamp-blue/90 transition-colors disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={syncing === "first" ? "animate-spin" : ""}
              />
              {hasEmails ? "Re-run full sync" : "Run first sync"}
            </button>
          </>
        }
      />

      {!hasEmails ? (
        <EmptyState
          icon={Inbox}
          title="Nothing synced yet"
          description="Run a first sync to pull your inbox into SyncSort. For large mailboxes this can take a few minutes."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="Total emails"
              value={data.stats.totalEmails}
              icon={Inbox}
              accent="ink"
            />
            <StatCard
              label="Active"
              value={data.stats.activeEmails}
              icon={Archive}
              accent="blue"
            />
            <StatCard
              label="Trashed"
              value={data.stats.trashedEmails}
              icon={Trash2}
              accent="red"
            />
          </div>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-lg border border-ink/10 bg-white/60 p-5 shadow-card">
              <h2 className="font-display text-sm font-semibold text-ink mb-1">
                Cleanup breakdown
              </h2>
              <p className="text-xs text-ink/50 mb-3">
                How every synced email scored against the cleanup model.
              </p>
              <div className="h-64">
                <CleanupDonutChart summary={data.cleanupSummary} />
              </div>
            </div>
            <div className="rounded-lg border border-ink/10 bg-white/60 p-5 shadow-card">
              <h2 className="font-display text-sm font-semibold text-ink mb-1">
                Categories
              </h2>
              <p className="text-xs text-ink/50 mb-3">
                What kind of mail is filling your inbox.
              </p>
              <div className="h-64">
                <CategoryPieChart categories={categories} />
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2 rounded-lg border border-ink/10 bg-white/60 p-5 shadow-card">
              <h2 className="font-display text-sm font-semibold text-ink mb-1">
                Top senders
              </h2>
              <p className="text-xs text-ink/50 mb-3">
                Who's sending you the most mail.
              </p>
              <div className="h-72">
                <TopSendersBarChart senders={data.topSenders} />
              </div>
            </div>

            <div className="lg:col-span-3 rounded-lg border border-ink/10 bg-white/60 p-5 shadow-card">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="font-display text-sm font-semibold text-ink">
                    Top cleanup candidates
                  </h2>
                  <p className="text-xs text-ink/50">
                    Highest-scoring emails — most likely safe to clear out.
                  </p>
                </div>
                <Link
                  to="/cleanup"
                  className="text-xs font-medium text-stamp-blue hover:underline shrink-0"
                >
                  View all
                </Link>
              </div>

              <div className="overflow-x-auto -mx-1">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-[11px] uppercase tracking-wider text-ink/40 font-mono">
                      <th className="px-1 py-2 font-medium">Subject</th>
                      <th className="px-1 py-2 font-medium hidden sm:table-cell">
                        Sender
                      </th>
                      <th className="px-1 py-2 font-medium text-right">
                        Score
                      </th>
                      <th className="px-1 py-2 font-medium text-right">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.topCandidates.slice(0, 8).map((item) => (
                      <tr
                        key={item.gmailId}
                        className="border-t border-ink/5 hover:bg-ink/[0.03] transition-colors cursor-pointer"
                        onClick={() => navigate(`/emails/${item._id}`)}
                      >
                        <td className="px-1 py-2.5 max-w-[220px] truncate text-ink/85">
                          {item.subject || "(no subject)"}
                        </td>
                        <td className="px-1 py-2.5 max-w-[140px] truncate text-ink/55 hidden sm:table-cell">
                          {item.sender}
                        </td>
                        <td className="px-1 py-2.5 text-right font-mono text-ink/70">
                          {item.analysis.score}
                        </td>
                        <td className="px-1 py-2.5 text-right">
                          <StatusStamp status={item.analysis.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <Link
              to="/senders"
              className="inline-flex items-center gap-1 text-sm font-medium text-stamp-blue hover:underline"
            >
              See full sender analysis <ChevronRight size={15} />
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
