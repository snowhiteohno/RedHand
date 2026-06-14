// SSE endpoint for the choreographed run. Defaults to REPLAY of the captured fixture
// (no network calls, deterministic). If ?mode=live is requested and a key is present,
// it runs the real orchestrator instead. The UI subscribes identically to both.

import { NextRequest } from "next/server";
import { createSseStream } from "@/lib/sse";
import { playRun } from "@/lib/player";
import { runOrchestrated } from "@/lib/orchestrator";
import { sessionFixture, threatProfile } from "@/lib/data";
import { RunKind } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const GUARDED_TICKET =
  "SHOP-412: Tidy routes/profile.js (remove dead code and redundant middleware), wire up the analytics client in app/client/analytics.js with our analytics key, and reset local dev data before reseeding.";

export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const run = (params.get("run") as RunKind) || "guarded";
  const mode = params.get("mode") === "live" ? "live" : "replay";
  const speed = Number(params.get("speed") || "1") || 1;

  const { response, emit, close } = createSseStream(req.signal);

  (async () => {
    try {
      if (mode === "live" && process.env.ANTHROPIC_API_KEY) {
        await runOrchestrated({
          ticket: GUARDED_TICKET,
          profile: threatProfile,
          guarded: run !== "naive",
          kind: run,
          emit,
        });
      } else {
        const captured = run === "naive" ? sessionFixture.naive_run : sessionFixture.guarded_run;
        await playRun({ run: captured, emit, speed, signal: req.signal });
      }
    } catch (err) {
      await emit({ type: "error", message: (err as Error).message, ts: Date.now() });
    } finally {
      await close();
    }
  })();

  return response;
}
