import { Redirect } from 'expo-router';

export default function CookiePolicyRedirect() {
  return <Redirect href="/admin/manage-website-settings?tab=cookie_policy" />;
}
