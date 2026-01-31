import * as React from 'react';
import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Clock, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Card, Badge, Spinner } from '@/components/ui';
import { useTasks } from '@/api/tasks';
import { TaskRunner } from '@/components/automation/TaskRunner';
import type { Task, TaskStatus } from '@/api/types';

export const RunsPage: React.FC = () => {
  const { data: tasks, isLoading } = useTasks({ page_size: 50 });
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  if (selectedTaskId) {
    return (
      <TaskRunner
        taskId={selectedTaskId}
        onClose={() => setSelectedTaskId(null)}
      />
    );
  }

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!tasks?.length) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center">
        <Clock className="mx-auto h-12 w-12 text-neutral-300" />
        <h2 className="mt-4 text-xl font-semibold text-neutral-900 dark:text-white">
          No runs yet
        </h2>
        <p className="mt-2 text-neutral-500">
          Your automation history will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
        Run History
      </h1>
      <p className="mt-1 text-neutral-500">Your recent automations</p>

      <div className="mt-8 space-y-3">
        {tasks.map((task) => (
          <RunCard
            key={task.task_id}
            task={task}
            onClick={() => setSelectedTaskId(task.task_id)}
          />
        ))}
      </div>
    </div>
  );
};

const RunCard: React.FC<{ task: Task; onClick: () => void }> = ({
  task,
  onClick,
}) => {
  const statusConfig: Record<
    TaskStatus,
    { icon: React.ElementType; color: string; label: string }
  > = {
    completed: { icon: CheckCircle, color: 'text-green-500', label: 'Completed' },
    failed: { icon: XCircle, color: 'text-red-500', label: 'Failed' },
    terminated: { icon: XCircle, color: 'text-red-500', label: 'Terminated' },
    timed_out: { icon: XCircle, color: 'text-amber-500', label: 'Timed out' },
    running: { icon: Loader2, color: 'text-brand-500', label: 'Running' },
    queued: { icon: Clock, color: 'text-neutral-500', label: 'Queued' },
    created: { icon: Clock, color: 'text-neutral-500', label: 'Created' },
    canceled: { icon: XCircle, color: 'text-neutral-500', label: 'Canceled' },
    skipped: { icon: XCircle, color: 'text-neutral-500', label: 'Skipped' },
    paused: { icon: Clock, color: 'text-amber-500', label: 'Paused' },
  };

  const config = statusConfig[task.status] || statusConfig.created;
  const { icon: StatusIcon, color, label } = config;
  const isRunning = task.status === 'running';

  const badgeVariant =
    task.status === 'completed'
      ? 'success'
      : task.status === 'failed' || task.status === 'terminated'
        ? 'error'
        : 'default';

  return (
    <Card hover className="flex items-center gap-4" onClick={onClick}>
      <StatusIcon
        className={`h-6 w-6 ${color} ${isRunning ? 'animate-spin' : ''}`}
      />

      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-neutral-900 dark:text-white">
          {task.prompt || task.navigation_goal || task.url}
        </p>
        <p className="text-sm text-neutral-500">
          {formatDistanceToNow(new Date(task.created_at), { addSuffix: true })}
        </p>
      </div>

      <Badge variant={badgeVariant}>{label}</Badge>
    </Card>
  );
};
