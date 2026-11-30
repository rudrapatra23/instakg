
import { create } from 'zustand';
import { api } from '../lib/api';
import type { AutomationRule, ActivityLog } from '../types';

type NewAutomationRule = Omit<
  AutomationRule,
  'id' | 'createdAt' | 'stats'
>;

interface AutomationState {
  rules: AutomationRule[];
  logs: ActivityLog[];
  loading: boolean;
  saving: boolean;
  error: string | null;

  fetchAutomations: (accountId: string) => Promise<void>;
  addRule: (accountId: string, rule: NewAutomationRule) => Promise<void>;
  toggleRule: (id: string, active: boolean) => Promise<void>;
  deleteRule: (id: string) => Promise<void>;
}

export const useAutomationStore = create<AutomationState>((set, get) => ({
  rules: [],
  logs: [],
  loading: false,
  saving: false,
  error: null,

  fetchAutomations: async (accountId) => {
    set({ loading: true, error: null });

    try {
      const [rulesResponse, logsResponse] = await Promise.all([
        api.get('/api/automations', { params: { accountId } }),
        api.get('/api/automations/logs', { params: { accountId } }),
      ]);

      set({
        rules: rulesResponse.data.rules ?? [],
        logs: logsResponse.data.logs ?? [],
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to load automations';
      set({ error: message });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  addRule: async (accountId, rule) => {
    set({ saving: true, error: null });

    try {
      const response = await api.post('/api/automations', {
        ...rule,
        accountId,
      });

      const createdRule = response.data.rule;

      if (!createdRule) {
        throw new Error('Server did not return the created automation');
      }

      set((state) => ({ rules: [createdRule, ...state.rules] }));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to create automation';
      set({ error: message });
      throw error;
    } finally {
      set({ saving: false });
    }
  },

  toggleRule: async (id, active) => {
    await api.patch(`/api/automations/${id}`, { active });

    set((state) => ({
      rules: state.rules.map((rule) =>
        rule.id === id ? { ...rule, active } : rule
      ),
    }));
  },

  deleteRule: async (id) => {
    await api.delete(`/api/automations/${id}`);

    set((state) => ({
      rules: state.rules.filter((rule) => rule.id !== id),
    }));
  },
}));
