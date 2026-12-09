import { Redirect } from 'expo-router';

export default function AllTransactionsRedirect() {
  return <Redirect href="/admin/transactions-all" />;
}
