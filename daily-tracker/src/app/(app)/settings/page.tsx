"use client";
import { useStore } from "@/lib/data/store";
import { SettingsForm } from "@/components/settings/SettingsForm";

export default function SettingsPage() {
  const { data, actions, exportJson, importJson, resetAll, sync, backupAt } = useStore();
  const { displayName, tz, theme, perfMode } = data.profile;
  return (
    <div className="space-y-4">
      <h1 className="page-title">Pengaturan</h1>
      <SettingsForm
        profile={{ displayName, tz, theme, perfMode }}
        onSaveProfile={actions.updateProfile}
        sync={{ config: sync.config, status: sync.status, onSave: sync.setConfig, onTest: sync.test, onSyncNow: sync.syncNow, onGoogle: sync.signInGoogle }}
        data={{ exportJson, importJson, resetAll, backupAt }}
      />
    </div>
  );
}
