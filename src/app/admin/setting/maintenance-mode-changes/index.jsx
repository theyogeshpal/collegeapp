import { Redirect } from 'expo-router';
export default function MaintenanceModeChangesRedirect() {
  return <Redirect href="/admin/manage-general-settings?tab=maintenance" />;
}
