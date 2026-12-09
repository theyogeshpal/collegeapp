import { Redirect } from 'expo-router';

export default function ContactUsRedirect() {
  return <Redirect href="/admin/manage-website-settings?tab=feedback" />;
}
