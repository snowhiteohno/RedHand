// Static data the client needs up front: the rich threat profile (with interrogation logs)
// for the provenance drawer, and both captured PRs for the counterfactual reveal.
// No secrets, no environment values are ever included here.

import { NextResponse } from "next/server";
import { sessionFixture, threatProfile } from "@/lib/data";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    threat_profile: threatProfile,
    pr_without: sessionFixture.pr_without,
    pr_with: sessionFixture.pr_with,
  });
}
