import { simulateApiCall } from "@/services/apiClient";

export interface SystemSettings {
  platformName: string;
  platformUrl: string;
  supportEmail: string;
  defaultLanguage: string;
  maintenanceMode: boolean;
}

let mockSettings: SystemSettings = {
  platformName: "LuxeStream",
  platformUrl: "https://luxestream.com",
  supportEmail: "support@luxestream.com",
  defaultLanguage: "English (US)",
  maintenanceMode: false,
};

export const getSystemSettings = async (): Promise<SystemSettings> => {
  return simulateApiCall(mockSettings, 200);
};

export const updateSystemSettings = async (settings: Partial<SystemSettings>): Promise<SystemSettings> => {
  mockSettings = { ...mockSettings, ...settings };
  return simulateApiCall(mockSettings, 200);
};
