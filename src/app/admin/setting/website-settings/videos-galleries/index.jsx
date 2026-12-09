import { Redirect } from 'expo-router';

export default function VideosGalleriesRedirect() {
  return <Redirect href="/admin/manage-website-settings?tab=youtube_videos" />;
}
