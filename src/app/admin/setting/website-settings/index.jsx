import { Redirect } from 'expo-router';

export default function WebsiteSettingsRedirect() {
  return <Redirect href="/admin/manage-website-settings?tab=common" />;
}
