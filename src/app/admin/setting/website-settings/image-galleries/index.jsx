import { Redirect } from 'expo-router';

export default function ImageGalleriesRedirect() {
  return <Redirect href="/admin/manage-website-settings?tab=gallery" />;
}
