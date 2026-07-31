import { useEffect, useState } from "react";

import { dashboardApi } from "../api/services";
import { ErrorBanner } from "../components/ErrorBanner";
import { LoadingSpinner } from "../components/LoadingSpinner";
import type { DashboardStats } from "../types/models";

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const result = await dashboardApi.stats();
        setStats(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading dashboard..." />;
  }

  return (
    <section className="stack">
      <h1>Dashboard</h1>
      <ErrorBanner message={error} />
      {stats && (
        <div className="grid">
          <div className="card"><strong>{stats.total_projects}</strong><span>Total Projects</span></div>
          <div className="card"><strong>{stats.active_projects}</strong><span>Active Projects</span></div>
          <div className="card"><strong>{stats.completed_projects}</strong><span>Completed Projects</span></div>
          <div className="card"><strong>{stats.total_tasks}</strong><span>Total Tasks</span></div>
          <div className="card"><strong>{stats.completed_tasks}</strong><span>Completed Tasks</span></div>
          <div className="card"><strong>{stats.overdue_tasks}</strong><span>Overdue Tasks</span></div>
        </div>
      )}
    </section>
  );
}
