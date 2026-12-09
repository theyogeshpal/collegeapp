import { Redirect } from 'expo-router';

export default function NewsSubscriptionLetterEmailRedirect() {
  return <Redirect href="/admin/manage-subscribers" />;
}
