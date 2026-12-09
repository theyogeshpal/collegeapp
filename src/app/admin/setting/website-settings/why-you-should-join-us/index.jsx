import { Redirect } from 'expo-router';

export default function WhyJoinRedirect() {
  return <Redirect href="/admin/manage-website-settings?tab=why_join" />;
}
