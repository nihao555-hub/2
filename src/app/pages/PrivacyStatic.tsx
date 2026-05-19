import PuckPageView from "../components/PuckPageView";
import PrivacyStatic from "./PrivacyStatic";

export default function Privacy() {
  return <PuckPageView slug="privacy" fallback={<PrivacyStatic />} />;
}
