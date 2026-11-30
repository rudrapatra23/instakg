import type { AutomationRule, ActivityLog, DashboardStats } from '../types';

export const INITIAL_AUTOMATIONS: AutomationRule[] = [];

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [];

export const INITIAL_STATS: DashboardStats = {
  totalComments: 0,
  totalCommentsDelta: 'Real-time',
  dmsSent: 0,
  dmsDeliveryRate: '100%',
  clicksConverted: 0,
  conversionRate: '0%',
  activeRulesCount: 0,
};
