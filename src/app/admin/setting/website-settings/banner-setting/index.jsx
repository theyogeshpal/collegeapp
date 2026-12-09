import { Redirect } from 'expo-router';

export default function BannerSettingRedirect() {
  return <Redirect href="/admin/manage-website-settings?tab=slider" />;
}
