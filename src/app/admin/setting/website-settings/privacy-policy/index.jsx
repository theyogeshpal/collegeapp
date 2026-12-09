import { Redirect } from 'expo-router';

export default function PrivacyPolicyRedirect() {
  return <Redirect href="/admin/manage-website-settings?tab=privacy_policy" />;
}
