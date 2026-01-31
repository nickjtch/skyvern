import * as React from 'react';
import { useState, useEffect } from 'react';
import { Key, User, CreditCard, Lock, Trash2, Plus, Check } from 'lucide-react';
import { Button, Card, Input, Spinner } from '@/components/ui';
import { useCredentials, useDeleteCredential } from '@/api/credentials';
import { getApiKey, setApiKey, removeApiKey } from '@/api/client';

export const SettingsPage: React.FC = () => {
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [savedApiKey, setSavedApiKey] = useState<string | null>(null);
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    setSavedApiKey(getApiKey());
  }, []);

  const handleSaveApiKey = () => {
    if (apiKeyInput.trim()) {
      setApiKey(apiKeyInput.trim());
      setSavedApiKey(apiKeyInput.trim());
      setApiKeyInput('');
      setShowSaved(true);
      setTimeout(() => setShowSaved(false), 2000);
    }
  };

  const handleRemoveApiKey = () => {
    removeApiKey();
    setSavedApiKey(null);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
        Settings
      </h1>
      <p className="mt-1 text-neutral-500">Manage your account and credentials</p>

      {/* API Key Section */}
      <Card className="mt-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 dark:bg-brand-900">
            <Key className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          </div>
          <div>
            <h2 className="font-semibold text-neutral-900 dark:text-white">
              API Key
            </h2>
            <p className="text-sm text-neutral-500">
              Connect to your Skyvern account
            </p>
          </div>
        </div>

        <div className="mt-4">
          {savedApiKey ? (
            <div className="flex items-center justify-between rounded-lg border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-700 dark:bg-neutral-800">
              <div className="flex items-center gap-2">
                <Check className="h-4 w-4 text-green-500" />
                <span className="text-sm text-neutral-600 dark:text-neutral-400">
                  API key configured: {savedApiKey.slice(0, 8)}...
                </span>
              </div>
              <Button variant="ghost" size="sm" onClick={handleRemoveApiKey}>
                Remove
              </Button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Input
                type="password"
                placeholder="Enter your API key"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                className="flex-1"
              />
              <Button onClick={handleSaveApiKey} disabled={!apiKeyInput.trim()}>
                {showSaved ? <Check className="h-4 w-4" /> : 'Save'}
              </Button>
            </div>
          )}
          <p className="mt-2 text-xs text-neutral-400">
            Get your API key from{' '}
            <a
              href="https://app.skyvern.com/settings"
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-500 hover:underline"
            >
              app.skyvern.com/settings
            </a>
          </p>
        </div>
      </Card>

      {/* Credentials Section */}
      <CredentialsSection />
    </div>
  );
};

const CredentialsSection: React.FC = () => {
  const { data: credentials, isLoading } = useCredentials();
  const deleteCredential = useDeleteCredential();

  const getCredentialIcon = (type: string) => {
    switch (type) {
      case 'password':
        return User;
      case 'credit_card':
        return CreditCard;
      default:
        return Lock;
    }
  };

  return (
    <Card className="mt-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 dark:bg-brand-900">
            <Lock className="h-5 w-5 text-brand-600 dark:text-brand-400" />
          </div>
          <div>
            <h2 className="font-semibold text-neutral-900 dark:text-white">
              Saved Accounts
            </h2>
            <p className="text-sm text-neutral-500">
              Credentials for automated logins
            </p>
          </div>
        </div>
        <Button variant="secondary" size="sm">
          <Plus className="mr-2 h-4 w-4" />
          Add
        </Button>
      </div>

      {isLoading ? (
        <div className="mt-4 flex justify-center py-8">
          <Spinner />
        </div>
      ) : !credentials?.length ? (
        <div className="mt-4 rounded-lg border border-dashed border-neutral-300 p-6 text-center dark:border-neutral-700">
          <Lock className="mx-auto h-8 w-8 text-neutral-300" />
          <p className="mt-2 text-sm text-neutral-500">
            No saved credentials yet
          </p>
        </div>
      ) : (
        <div className="mt-4 space-y-2">
          {credentials.map((credential) => {
            const Icon = getCredentialIcon(credential.credential_type);
            return (
              <div
                key={credential.credential_id}
                className="flex items-center justify-between rounded-lg border border-neutral-200 p-3 dark:border-neutral-700"
              >
                <div className="flex items-center gap-3">
                  <Icon className="h-5 w-5 text-neutral-400" />
                  <div>
                    <p className="font-medium text-neutral-900 dark:text-white">
                      {credential.name}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {credential.credential?.username ||
                        credential.credential?.last_four
                          ? `****${credential.credential.last_four}`
                          : credential.credential_type}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    deleteCredential.mutate(credential.credential_id)
                  }
                >
                  <Trash2 className="h-4 w-4 text-neutral-400 hover:text-red-500" />
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};
