import type { Metadata } from "next";
import Atlas from "@/components/gar/Atlas";

export const metadata: Metadata = {
  title: "World Risk Atlas | GAR 2025 Resilience Pays",
  description:
    "Interactive 3D atlas of disaster losses, mortality, people affected, early-warning coverage and future flood risk for 62 countries, from the UNDRR Global Assessment Report 2025.",
};

export default function AtlasPage() {
  return <Atlas />;
}
