import PuckPageView from "../components/PuckPageView";
import TermsStatic from "./TermsStatic";

export default function TermsStatic() {
  return <PuckPageView slug="terms" fallback={<TermsStatic />} />;
}

