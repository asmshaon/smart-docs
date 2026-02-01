import { SettingsScreen } from '@/screens/settings-screen';
import { usePinStore } from '@/store/pin-store';

export default function SettingsRoute() {
  usePinStore.getState().checkPinStatus();
  return <SettingsScreen />;
}
