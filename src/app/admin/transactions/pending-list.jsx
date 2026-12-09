import { Redirect } from 'expo-router';

export default function PendingListRedirect() {
  return <Redirect href="/admin/transactions-pending" />;
}
