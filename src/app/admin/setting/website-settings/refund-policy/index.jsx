import { Redirect } from 'expo-router';

export default function RefundPolicyRedirect() {
  return <Redirect href="/admin/manage-website-settings?tab=refund_policy" />;
}
