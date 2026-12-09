import { Redirect } from 'expo-router';

export default function SubscriptionEmailTemplateRedirect() {
  return <Redirect href="/admin/manage-email-templates" />;
}
