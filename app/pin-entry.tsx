import { PinEntryScreen } from '@/screens/pin-entry-screen';
import { usePinStore } from '@/store/pin-store';

export default function PinEntryRoute() {
  usePinStore.getState().checkPinStatus();
  return <PinEntryScreen />;
}
