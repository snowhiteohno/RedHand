// Server-side loaders for the static threat profile and session fixture.

import threatProfileJson from "@/data/threat_profile.json";
import sessionFixtureJson from "@/data/session_fixture.json";
import { SessionFixture, ThreatProfile } from "./types";

export const threatProfile = threatProfileJson as ThreatProfile;
export const sessionFixture = sessionFixtureJson as unknown as SessionFixture;
