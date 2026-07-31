import { useEffect, useState } from "react";

import { projectApi, taskApi } from "../api/services";
import { ErrorBanner } from "../components/ErrorBanner";
import { LoadingSpinner } from "../components/LoadingSpinner";
import type { Project, Task } from "../types/models";

export function TasksPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");

  useEffect(() => {
    const bootstrap = async () => {
      setLoading(true);
      try {
        const projectResponse = await projectApi.list();
        setProjects(projectResponse.items);
        if (projectResponse.items.length > 0) {
          setSelectedProjectId(projectResponse.items[0].id);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load projects");
      } finally {
        setLoading(false);
      }
    };

    void bootstrap();
  }, []);

  const loadTasks = async () => {
    if (!selectedProjectId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await taskApi.list(selectedProjectId, {
        query: query || undefined,
        status: status || undefined,
        priority: priority || undefined
      });
      setTasks(response.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedProjectId) {
      void loadTasks();
    }
  }, [selectedProjectId]);

  return (
    <section className="stack">
      <h1>Tasks</h1>
      <ErrorBanner message={error} />

      <div className="card row wrap">
        <label>
          Project
          <select
            value={selectedProjectId ?? ""}
            onChange={(event) => setSelectedProjectId(event.target.value ? Number(event.target.value) : null)}
          >
            {projects.map((project) => (
              <option value={project.id} key={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Search Title
          <input value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>

        <label>
          Status
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="">Any</option>
            <option value="todo">Todo</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </label>

        <label>
          Priority
          <select value={priority} onChange={(event) => setPriority(event.target.value)}>
            <option value="">Any</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </label>

        <button onClick={() => void loadTasks()}>Apply</button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading tasks..." />
      ) : (
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Due Date</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td>{task.title}</td>
                <td>{task.status}</td>
                <td>{task.priority}</td>
                <td>{task.due_date ? new Date(task.due_date).toLocaleDateString() : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
