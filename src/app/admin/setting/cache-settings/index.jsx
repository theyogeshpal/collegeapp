import { Redirect } from 'expo-router';
export default function CacheSettingsRedirect() {
  return <Redirect href="/admin/manage-general-settings?tab=cache" />;
}
