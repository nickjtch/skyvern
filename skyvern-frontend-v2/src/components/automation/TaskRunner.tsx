import * as React from 'react';
import { X, CheckCircle, XCircle, Loader2, RotateCcw, ArrowLeft } from 'lucide-react';
import { Button, Card, Spinner } from '@/components/ui';
import { useTask, useTaskSteps, useCancelTask } from '@/api/tasks';
import type { TaskStatus } from '@/api/types';

interface TaskRunnerProps {
  taskId: string;
  onClose: () => void;
}

export const TaskRunner: React.FC<TaskRunnerProps> = ({ taskId, onClose }) => {
  const { data: task, isLoading } = useTask(taskId);
  const { data: steps } = useTaskSteps(taskId);
  const cancelTask = useCancelTask();

  if (isLoading || !task) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const isRunning =
    task.status === 'running' ||
    task.status === 'queued' ||
    task.status === 'created';
  const isComplete = task.status === 'completed';
  const isFailed =
    task.status === 'failed' ||
    task.status === 'terminated' ||
    task.status === 'timed_out';

  const handleCancel = () => {
    const runId = task.run_id || task.task_id;
    cancelTask.mutate(runId);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <StatusIcon status={task.status} />
          <div>
            <h1 className="text-xl font-bold text-neutral-900 dark:text-white">
              {isRunning && 'Running automation...'}
              {isComplete && 'Automation complete!'}
              {isFailed && 'Automation failed'}
            </h1>
            <p className="text-sm text-neutral-500">
              {task.prompt || task.navigation_goal || task.url}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* Progress Steps */}
      <Card className="mt-6">
        <h2 className="mb-4 font-semibold text-neutral-900 dark:text-white">
          Progress
        </h2>
        <div className="space-y-3">
          {steps?.map((step, index) => (
            <div key={step.step_id} className="flex items-start gap-3">
              <div className="mt-0.5">
                {step.status === 'completed' ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : step.status === 'running' ? (
                  <Loader2 className="h-5 w-5 animate-spin text-brand-500" />
                ) : (
                  <div className="h-5 w-5 rounded-full border-2 border-neutral-300" />
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                  Step {index + 1}
                </p>
                <p className="text-xs text-neutral-500">{step.status}</p>
              </div>
            </div>
          ))}

          {isRunning && (
            <div className="flex items-center gap-3 text-brand-500">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span className="text-sm">Working...</span>
            </div>
          )}
        </div>
      </Card>

      {/* Results (if complete) */}
      {isComplete && (task.extracted_information !== undefined || task.output !== undefined) ? (
        <Card className="mt-6">
          <h2 className="mb-4 font-semibold text-neutral-900 dark:text-white">
            Results
          </h2>
          <pre className="overflow-auto rounded-lg bg-neutral-100 p-4 text-sm dark:bg-neutral-800">
            {JSON.stringify(task.extracted_information ?? task.output, null, 2)}
          </pre>
        </Card>
      ) : null}

      {/* Error (if failed) */}
      {isFailed && task.failure_reason && (
        <Card className="mt-6 border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950">
          <h2 className="mb-2 font-semibold text-red-800 dark:text-red-200">
            What went wrong
          </h2>
          <p className="text-sm text-red-600 dark:text-red-300">
            {task.failure_reason}
          </p>
        </Card>
      )}

      {/* Actions */}
      <div className="mt-6 flex gap-3">
        {isRunning && (
          <Button
            variant="danger"
            onClick={handleCancel}
            loading={cancelTask.isPending}
          >
            Cancel
          </Button>
        )}
        {isComplete && (
          <>
            <Button variant="secondary">
              <RotateCcw className="mr-2 h-4 w-4" />
              Run Again
            </Button>
          </>
        )}
        {isFailed && (
          <Button variant="primary">
            <RotateCcw className="mr-2 h-4 w-4" />
            Try Again
          </Button>
        )}
        <Button variant="ghost" onClick={onClose}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Button>
      </div>
    </div>
  );
};

const StatusIcon: React.FC<{ status: TaskStatus }> = ({ status }) => {
  if (status === 'completed') {
    return <CheckCircle className="h-8 w-8 text-green-500" />;
  }
  if (status === 'failed' || status === 'terminated' || status === 'timed_out') {
    return <XCircle className="h-8 w-8 text-red-500" />;
  }
  return <Loader2 className="h-8 w-8 animate-spin text-brand-500" />;
};
