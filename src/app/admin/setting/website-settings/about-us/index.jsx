import { Redirect } from 'expo-router';

export default function AboutUsRedirect() {
  return <Redirect href="/admin/manage-website-settings?tab=about_us" />;
}
