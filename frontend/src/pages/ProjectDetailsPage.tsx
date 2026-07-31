import { ChangeEvent, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { API_BASE_URL } from "../api/client";
import { projectApi, taskApi } from "../api/services";
import { ErrorBanner } from "../components/ErrorBanner";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { TaskForm } from "../components/TaskForm";
import type { Project, Task } from "../types/models";

export function ProjectDetailsPage() {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const parsedProjectId = Number(projectId);

  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingTask, setSavingTask] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    if (!projectId) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [projectResult, taskResult] = await Promise.all([
        projectApi.get(parsedProjectId),
        taskApi.list(parsedProjectId)
      ]);
      setProject(projectResult);
      setTasks(taskResult.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load project details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [projectId]);

  const onCreateTask = async (payload: {
    title: string;
    description: string;
    status: string;
    priority: string;
    due_date: string | null;
    notes: string;
  }) => {
    if (!projectId) return;
    setSavingTask(true);
    setError(null);
    try {
      await taskApi.create(parsedProjectId, payload);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create task");
    } finally {
      setSavingTask(false);
    }
  };

  const onFileChange = async (event: ChangeEvent<HTMLInputElement>, taskId: number) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      await taskApi.uploadAttachment(parsedProjectId, taskId, file);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload attachment");
    }
  };

  const updateTaskStatus = async (task: Task) => {
    try {
      if (task.status === "completed") {
        await taskApi.reopen(parsedProjectId, task.id);
      } else {
        await taskApi.complete(parsedProjectId, task.id);
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update task");
    }
  };

  const deleteTask = async (taskId: number) => {
    try {
      await taskApi.remove(parsedProjectId, taskId);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete task");
    }
  };

  const archiveProject = async () => {
    if (!projectId) return;
    try {
      await projectApi.archive(parsedProjectId);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to archive project");
    }
  };

  const deleteProject = async () => {
    if (!projectId) return;
    try {
      await projectApi.remove(parsedProjectId);
      navigate("/projects");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete project");
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading project details..." />;
  }

  if (!project) {
    return <ErrorBanner message={error || "Project not found"} />;
  }

  return (
    <section className="stack">
      <div className="row spread">
        <div>
          <h1>{project.name}</h1>
          <p>{project.description}</p>
          <p className="muted">Status: {project.status}</p>
        </div>
        <div className="row">
          <Link to={`/projects/${project.id}/edit`} className="button-link">
            Edit
          </Link>
          <button className="secondary" onClick={() => void archiveProject()}>
            Archive
          </button>
          <button className="danger" onClick={() => void deleteProject()}>
            Delete
          </button>
        </div>
      </div>

      <ErrorBanner message={error} />

      <TaskForm onSubmit={onCreateTask} submitting={savingTask} />

      <h2>Tasks</h2>
      {tasks.length === 0 ? (
        <p className="muted">No tasks yet.</p>
      ) : (
        <div className="stack">
          {tasks.map((task) => (
            <article className="card stack" key={task.id}>
              <div className="row spread">
                <strong>{task.title}</strong>
                <div className="row">
                  <button className="secondary" onClick={() => void updateTaskStatus(task)}>
                    {task.status === "completed" ? "Reopen" : "Mark Complete"}
                  </button>
                  <button className="danger" onClick={() => void deleteTask(task.id)}>
                    Delete
                  </button>
                </div>
              </div>
              <p>{task.description}</p>
              <div className="row">
                <span className="badge">Status: {task.status}</span>
                <span className="badge">Priority: {task.priority}</span>
                <span className="badge">Due: {task.due_date ? new Date(task.due_date).toLocaleDateString() : "-"}</span>
              </div>
              <p className="muted">Notes: {task.notes || "-"}</p>
              <label>
                Upload attachment
                <input type="file" onChange={(event) => void onFileChange(event, task.id)} />
              </label>
              {task.attachments.length > 0 && (
                <ul>
                  {task.attachments.map((attachment) => (
                    <li key={attachment.id}>
                      <a
                        href={`${API_BASE_URL}/projects/${project.id}/tasks/attachments/${attachment.stored_filename}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {attachment.original_filename}
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
