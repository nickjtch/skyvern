import * as React from 'react';
import { useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  FileText,
  Briefcase,
  ShoppingCart,
  Database,
} from 'lucide-react';
import { Button, Card } from '@/components/ui';
import { useCreateTask } from '@/api/tasks';
import { TaskRunner } from '@/components/automation/TaskRunner';

const quickActions = [
  {
    icon: FileText,
    label: 'Download invoices',
    prompt: 'Download my invoices from',
  },
  { icon: Briefcase, label: 'Apply to jobs', prompt: 'Apply to jobs on' },
  { icon: ShoppingCart, label: 'E-commerce', prompt: 'Buy this product from' },
  { icon: Database, label: 'Extract data', prompt: 'Extract data from' },
];

// Helper to extract URL from prompt
function extractUrl(text: string): string | null {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const matches = text.match(urlRegex);
  return matches ? matches[0] : null;
}

export const HomePage: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const createTask = useCreateTask();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setError(null);

    // Try to extract URL from prompt
    const url = extractUrl(prompt);

    if (!url) {
      setError(
        'Please include a URL in your request (e.g., "Download invoices from https://aws.amazon.com")'
      );
      return;
    }

    try {
      const task = await createTask.mutateAsync({
        url: url,
        prompt: prompt,
        navigation_goal: prompt,
      });
      setActiveTaskId(task.task_id || task.run_id || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create task');
    }
  };

  // Show task runner if we have an active task
  if (activeTaskId) {
    return (
      <TaskRunner taskId={activeTaskId} onClose={() => setActiveTaskId(null)} />
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      {/* Hero */}
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600">
          <Sparkles className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-neutral-900 dark:text-white">
          What would you like to automate?
        </h1>
        <p className="mt-3 text-lg text-neutral-500">
          Describe your task in plain English. I'll handle the rest.
        </p>
      </div>

      {/* Main Input */}
      <form onSubmit={handleSubmit} className="mt-10">
        <div className="relative">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., Download all my invoices from https://console.aws.amazon.com/billing"
            rows={3}
            className="w-full rounded-2xl border border-neutral-300 bg-white p-5 pr-24 text-lg placeholder:text-neutral-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-900"
          />
          <Button
            type="submit"
            size="lg"
            loading={createTask.isPending}
            className="absolute bottom-4 right-4"
          >
            <ArrowRight className="h-5 w-5" />
          </Button>
        </div>
        {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
      </form>

      {/* Quick Actions */}
      <div className="mt-10">
        <h2 className="mb-4 text-sm font-medium text-neutral-500">
          Quick actions
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {quickActions.map((action) => (
            <button
              key={action.label}
              onClick={() => setPrompt(action.prompt + ' ')}
              className="flex flex-col items-center gap-2 rounded-xl border border-neutral-200 bg-white p-4 text-center transition-colors hover:border-brand-500 hover:bg-brand-50 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:bg-neutral-800"
            >
              <action.icon className="h-6 w-6 text-brand-500" />
              <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
                {action.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Templates */}
      <div className="mt-12">
        <h2 className="mb-4 text-sm font-medium text-neutral-500">
          Popular templates
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <TemplateCard
            title="Download AWS Invoices"
            description="Automatically download monthly invoices from AWS billing"
            time="~2 min"
            success={94}
            onClick={() =>
              setPrompt(
                'Download all my invoices from https://console.aws.amazon.com/billing'
              )
            }
          />
          <TemplateCard
            title="Apply to LinkedIn Jobs"
            description="Apply to jobs matching your criteria on LinkedIn"
            time="~5 min"
            success={87}
            onClick={() =>
              setPrompt(
                'Apply to software engineer jobs on https://linkedin.com/jobs'
              )
            }
          />
        </div>
      </div>
    </div>
  );
};

// Template Card Component
const TemplateCard: React.FC<{
  title: string;
  description: string;
  time: string;
  success: number;
  onClick: () => void;
}> = ({ title, description, time, success, onClick }) => (
  <Card hover className="flex flex-col" onClick={onClick}>
    <h3 className="font-semibold text-neutral-900 dark:text-white">{title}</h3>
    <p className="mt-1 text-sm text-neutral-500">{description}</p>
    <div className="mt-4 flex items-center gap-4 text-xs text-neutral-400">
      <span>{time}</span>
      <span>{success}% success</span>
    </div>
  </Card>
);
