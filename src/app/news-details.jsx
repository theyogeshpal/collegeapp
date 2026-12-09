import { Redirect, useLocalSearchParams } from 'expo-router';

export default function NewsDetailsRedirect() {
  const params = useLocalSearchParams();
  return <Redirect href={{ pathname: '/admin/news-details', params }} />;
}
