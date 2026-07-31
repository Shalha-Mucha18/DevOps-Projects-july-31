import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { projectApi } from "../api/services";
import { ErrorBanner } from "../components/ErrorBanner";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { ProjectForm } from "../components/ProjectForm";
import type { Project } from "../types/models";

export function EditProjectPage() {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (!projectId) return;
      setLoading(true);
      try {
        const result = await projectApi.get(Number(projectId));
        setProject(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load project");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [projectId]);

  const onSubmit = async (values: { name: string; description: string; status: string }) => {
    if (!projectId) return;
    setSaving(true);
    setError(null);
    try {
      await projectApi.update(Number(projectId), values);
      navigate(`/projects/${projectId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update project");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading project..." />;
  }

  if (!project) {
    return <ErrorBanner message={error || "Project not found"} />;
  }

  return (
    <section className="stack">
      <h1>Edit Project</h1>
      <ErrorBanner message={error} />
      <ProjectForm
        initialValues={{
          name: project.name,
          description: project.description || "",
          status: project.status
        }}
        onSubmit={onSubmit}
        submitting={saving}
      />
    </section>
  );
}
