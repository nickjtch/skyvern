import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './client';
import type { Credential, CreateCredentialRequest, PaginationParams } from './types';

// List credentials
export function useCredentials(params: PaginationParams = {}) {
  const { page = 1, page_size = 50 } = params;

  return useQuery({
    queryKey: ['credentials', page, page_size],
    queryFn: async () => {
      const response = await apiClient.get<Credential[]>('/credentials', {
        params: { page, page_size },
      });
      return response.data;
    },
  });
}

// Get credential by ID
export function useCredential(credentialId: string | null) {
  return useQuery({
    queryKey: ['credential', credentialId],
    queryFn: async () => {
      const response = await apiClient.get<Credential>(
        `/credentials/${credentialId}`
      );
      return response.data;
    },
    enabled: !!credentialId,
  });
}

// Create credential
export function useCreateCredential() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateCredentialRequest) => {
      const response = await apiClient.post<Credential>('/credentials', data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['credentials'] });
    },
  });
}

// Delete credential
export function useDeleteCredential() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (credentialId: string) => {
      await apiClient.post(`/credentials/${credentialId}/delete`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['credentials'] });
    },
  });
}
