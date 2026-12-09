import { Redirect } from 'expo-router';

export default function ModeratorsRedirect() {
  return <Redirect href="/admin/manage-moderators" />;
}
