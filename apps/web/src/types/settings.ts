export interface SettingsUser {
  id: string;
  email: string;
  createdAt: string;
}

export interface SettingsTelegramConnection {
  id: string;
  telegramChatId: string;
  telegramUserId: string | null;
  telegramUsername: string | null;
  isActive: boolean;
  connectedAt: string;
  lastTestedAt: string | null;
}

export interface SettingsPreferences {
  source: "latest_active_watch" | "defaults";
  alertOnPriceDrop: boolean;
  alertOnTargetReached: boolean;
  alertOnLowestPrice: boolean;
  alertOnBackInStock: boolean;
  cooldownHours: number;
}

export interface SettingsStats {
  activeProducts: number;
  activeWatches: number;
  unreadAlerts: number;
}

export interface SettingsPayload {
  user: SettingsUser;
  telegram: SettingsTelegramConnection | null;
  preferences: SettingsPreferences;
  stats: SettingsStats;
}

