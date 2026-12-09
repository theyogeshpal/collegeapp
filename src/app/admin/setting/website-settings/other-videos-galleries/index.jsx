import { Redirect } from 'expo-router';

export default function OtherVideosGalleriesRedirect() {
  return <Redirect href="/admin/manage-website-settings?tab=other_videos" />;
}
