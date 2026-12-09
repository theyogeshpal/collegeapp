import { Redirect } from 'expo-router';
export default function LogoSettingsRedirect() {
  return <Redirect href="/admin/manage-general-settings?tab=logo" />;
}
