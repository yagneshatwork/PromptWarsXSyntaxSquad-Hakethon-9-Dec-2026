import { PlannerClient } from "@/components/PlannerClient";
import { getDefaultProviderFromEnv } from "@/lib/aiProviders";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const defaultProvider = getDefaultProviderFromEnv();
  return <PlannerClient defaultProvider={defaultProvider} />;
}
