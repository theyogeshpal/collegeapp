import { Redirect } from 'expo-router';

export default function SendMailListRedirect() {
  return <Redirect href="/admin/send-subscription-email" />;
}
