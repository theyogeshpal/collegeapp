import { Redirect } from 'expo-router';

export default function AdminTransactionsRedirect() {
  return <Redirect href="/admin/transactions-all" />;
}
