import { Redirect } from 'expo-router';

export default function ImageGalleriesCategoriesRedirect() {
  return <Redirect href="/admin/manage-website-settings?tab=gallery_categories" />;
}
