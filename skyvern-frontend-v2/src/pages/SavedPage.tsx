import * as React from 'react';
import { Bookmark, Plus } from 'lucide-react';
import { Button, Card, Spinner } from '@/components/ui';
import { useWorkflows } from '@/api/workflows';
import type { Workflow } from '@/api/types';

export const SavedPage: React.FC = () => {
  const { data: workflows, isLoading } = useWorkflows({
    only_saved_tasks: true,
    page_size: 50,
  });

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
            Saved Automations
          </h1>
          <p className="mt-1 text-neutral-500">
            Your saved workflows and templates
          </p>
        </div>
        <Button variant="secondary">
          <Plus className="mr-2 h-4 w-4" />
          New Workflow
        </Button>
      </div>

      {!workflows?.length ? (
        <div className="mt-12 text-center">
          <Bookmark className="mx-auto h-12 w-12 text-neutral-300" />
          <h2 className="mt-4 text-xl font-semibold text-neutral-900 dark:text-white">
            No saved automations
          </h2>
          <p className="mt-2 text-neutral-500">
            Save frequently used automations for quick access.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {workflows.map((workflow) => (
            <WorkflowCard key={workflow.workflow_permanent_id} workflow={workflow} />
          ))}
        </div>
      )}
    </div>
  );
};

const WorkflowCard: React.FC<{ workflow: Workflow }> = ({ workflow }) => {
  return (
    <Card hover className="flex flex-col">
      <h3 className="font-semibold text-neutral-900 dark:text-white">
        {workflow.title}
      </h3>
      {workflow.description && (
        <p className="mt-1 text-sm text-neutral-500">{workflow.description}</p>
      )}
      <div className="mt-auto flex items-center justify-between pt-4">
        <span className="text-xs text-neutral-400">
          v{workflow.version}
        </span>
        <Button variant="ghost" size="sm">
          Run
        </Button>
      </div>
    </Card>
  );
};
