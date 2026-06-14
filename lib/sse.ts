// Tiny SSE helper. Builds a streaming Response and gives the caller an emit() that
// serializes RedhandEvents as `data: <json>\n\n`. One-way stream, which is all we need.

import { RedhandEvent } from "./types";

export interface SseStream {
  response: Response;
  emit: (event: RedhandEvent) => Promise<void>;
  close: () => Promise<void>;
}

export function createSseStream(signal?: AbortSignal): SseStream {
  const encoder = new TextEncoder();
  let controller: ReadableStreamDefaultController<Uint8Array>;
  let closed = false;

  const stream = new ReadableStream<Uint8Array>({
    start(c) {
      controller = c;
    },
    cancel() {
      closed = true;
    },
  });

  const emit = async (event: RedhandEvent) => {
    if (closed || signal?.aborted) return;
    try {
      controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
    } catch {
      closed = true;
    }
  };

  const close = async () => {
    if (closed) return;
    closed = true;
    try {
      controller.close();
    } catch {
      /* already closed */
    }
  };

  const response = new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });

  return { response, emit, close };
}
