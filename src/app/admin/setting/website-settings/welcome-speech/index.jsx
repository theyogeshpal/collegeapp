import { Redirect } from 'expo-router';

export default function WelcomeSpeechRedirect() {
  return <Redirect href="/admin/manage-website-settings?tab=welcome_speech" />;
}
