"use client";

import { useEffect, useState } from "react";
import { getSystemSettings, updateSystemSettings, SystemSettings } from "../services/settingsService";
import { 
  FiGlobe, 
  FiStar, 
  FiCreditCard, 
  FiMail, 
  FiShield, 
  FiTv, 
  FiDatabase, 
  FiKey, 
  FiUsers, 
  FiArchive 
} from "react-icons/fi";
import { LuLoader } from "react-icons/lu";

export default function SettingsView() {
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "Platform" | "Brand" | "Payment" | "Email" | "Security" | "Streaming" | "Storage" | "API" | "Roles" | "Backup"
  >("Platform");

  useEffect(() => {
    async function load() {
      const data = await getSystemSettings();
      setSettings(data);
    }
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    setSaving(true);
    try {
      await updateSystemSettings(settings);
      alert("Settings saved successfully!");
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return (
      <div className="bg-white rounded-3xl border border-zinc-200/50 p-6 h-96 animate-pulse" />
    );
  }

  // Settings Sidebar Options definition
  const sidebarItems = [
    { id: "Platform" as const, label: "Platform", icon: <FiGlobe size={15} /> },
    { id: "Brand" as const, label: "Brand", icon: <FiStar size={15} /> },
    { id: "Payment" as const, label: "Payment", icon: <FiCreditCard size={15} /> },
    { id: "Email" as const, label: "Email", icon: <FiMail size={15} /> },
    { id: "Security" as const, label: "Security", icon: <FiShield size={15} /> },
    { id: "Streaming" as const, label: "Streaming", icon: <FiTv size={15} /> },
    { id: "Storage" as const, label: "Storage", icon: <FiDatabase size={15} /> },
    { id: "API" as const, label: "API", icon: <FiKey size={15} /> },
    { id: "Roles" as const, label: "Roles", icon: <FiUsers size={15} /> },
    { id: "Backup" as const, label: "Backup", icon: <FiArchive size={15} /> },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div>
        <h2 className="text-xl font-bold text-zinc-950">Settings</h2>
        <p className="text-xs font-semibold text-zinc-400 mt-1">
          Configure platform preferences and integrations
        </p>
      </div>

      {/* Two-Column Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Column: Settings Navigation Sidebar */}
        <div className="flex flex-col gap-1 select-none">
          {sidebarItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
                  isActive
                    ? "bg-[#fdfbf6] text-[#c5a85a] border-[#e0b343]/15 shadow-sm"
                    : "bg-transparent text-zinc-400 hover:text-zinc-700 hover:bg-zinc-50/50 border-transparent"
                }`}
              >
                <span className={isActive ? "text-[#c5a85a]" : "text-zinc-400"}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Column: Config Form Panel */}
        <div className="bg-white rounded-3xl border border-zinc-200/50 p-6 shadow-sm lg:col-span-3">
          <form onSubmit={handleSubmit} className="space-y-6">
            <h3 className="text-sm font-extrabold text-zinc-900 border-b border-zinc-100 pb-3">
              {activeTab} Settings
            </h3>

            {activeTab === "Platform" ? (
              <div className="space-y-5">
                {/* Platform Name */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-zinc-400">Platform Name</label>
                  <input
                    type="text"
                    value={settings.platformName}
                    onChange={(e) => setSettings({ ...settings, platformName: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm border border-zinc-200 rounded-2xl focus:outline-none focus:border-[#e0b343] font-semibold text-zinc-800 bg-white"
                    placeholder="LuxeStream"
                    required
                  />
                </div>

                {/* Platform URL */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-zinc-400">Platform URL</label>
                  <input
                    type="url"
                    value={settings.platformUrl}
                    onChange={(e) => setSettings({ ...settings, platformUrl: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm border border-zinc-200 rounded-2xl focus:outline-none focus:border-[#e0b343] font-semibold text-zinc-800 bg-white"
                    placeholder="https://luxestream.com"
                    required
                  />
                </div>

                {/* Support Email */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-zinc-400">Support Email</label>
                  <input
                    type="email"
                    value={settings.supportEmail}
                    onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm border border-zinc-200 rounded-2xl focus:outline-none focus:border-[#e0b343] font-semibold text-zinc-800 bg-white"
                    placeholder="support@luxestream.com"
                    required
                  />
                </div>

                {/* Default Language */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-zinc-400">Default Language</label>
                  <select
                    value={settings.defaultLanguage}
                    onChange={(e) => setSettings({ ...settings, defaultLanguage: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm border border-zinc-200 rounded-2xl focus:outline-none focus:border-[#e0b343] font-semibold text-zinc-850 bg-white cursor-pointer"
                  >
                    <option>English (US)</option>
                    <option>Spanish (ES)</option>
                    <option>French (FR)</option>
                    <option>German (DE)</option>
                    <option>Japanese (JP)</option>
                  </select>
                </div>

                {/* Maintenance Mode Toggle */}
                <div className="flex items-center justify-between pt-2">
                  <div>
                    <h4 className="text-xs font-bold text-zinc-800">Maintenance Mode</h4>
                    <p className="text-[10px] font-semibold text-zinc-400 mt-0.5">
                      Restrict public video portal access while upgrades are in progress
                    </p>
                  </div>
                  <div
                    onClick={() => setSettings({ ...settings, maintenanceMode: !settings.maintenanceMode })}
                    className={`w-11 h-6 rounded-full flex items-center p-0.5 cursor-pointer transition-colors ${
                      settings.maintenanceMode ? "bg-[#e0b343] justify-end" : "bg-zinc-800 justify-start"
                    }`}
                  >
                    <div className="w-5 h-5 bg-white rounded-full shadow-md" />
                  </div>
                </div>

                {/* Action button */}
                <div className="pt-4 border-t border-zinc-100 flex items-center">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex items-center gap-1.5 bg-[#e0b343] hover:bg-[#c5a85a] disabled:opacity-50 text-zinc-950 px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-[rgba(197,168,90,0.1)]"
                  >
                    {saving ? (
                      <>
                        <LuLoader size={14} className="animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <span>Save Changes</span>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest block mb-1">
                  Configurations for {activeTab}
                </span>
                <p className="text-[10px] text-zinc-400 font-semibold">
                  This panel will connect to live settings schemas soon.
                </p>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
