import { Redirect } from 'expo-router';

export default function TermsConditionRedirect() {
  return <Redirect href="/admin/manage-website-settings?tab=terms" />;
}
