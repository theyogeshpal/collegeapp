import { Redirect } from 'expo-router';
export default function StorageSettingsRedirect() {
  return <Redirect href="/admin/manage-general-settings?tab=storage" />;
}
