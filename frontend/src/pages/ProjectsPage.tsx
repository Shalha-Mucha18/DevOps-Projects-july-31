import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { projectApi } from "../api/services";
import { ErrorBanner } from "../components/ErrorBanner";
import { LoadingSpinner } from "../components/LoadingSpinner";
import type { Project } from "../types/models";

export function ProjectsPage() {
  const [items, setItems] = useState<Project[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async (search?: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await projectApi.list(search);
      setItems(response.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <section className="stack">
      <div className="row spread">
        <h1>Projects</h1>
        <Link to="/projects/new" className="button-link">
          Create Project
        </Link>
      </div>

      <div className="row">
        <input
          placeholder="Search by project name"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button onClick={() => void load(query)}>Search</button>
      </div>

      <ErrorBanner message={error} />
      {loading ? (
        <LoadingSpinner label="Loading projects..." />
      ) : (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Status</th>
              <th>Owner</th>
              <th>Updated</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((project) => (
              <tr key={project.id}>
                <td>{project.name}</td>
                <td>{project.status}</td>
                <td>{project.owner.full_name}</td>
                <td>{new Date(project.updated_at).toLocaleString()}</td>
                <td>
                  <Link to={`/projects/${project.id}`}>Open</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
