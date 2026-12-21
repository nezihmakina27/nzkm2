export const dynamic = "force-dynamic";
export const revalidate = 0;
export const runtime = "nodejs";

// App Router route handlers cannot upgrade to WebSocket. Server-Sent Events
// give the same server -> browser push over the same origin (CSP connect-src 'self').
export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  const encoder = new TextEncoder();
  let timer: ReturnType<typeof setInterval> | undefined;
  let last = "";
  let closed = false;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const push = (text: string) => {
        if (!closed) controller.enqueue(encoder.encode(text));
      };

      const tick = async () => {
        if (closed) return;
        try {
          const res = await fetch(`${origin}/api/market-rates`, { cache: "no-store" });
          if (res.ok) {
            const json = await res.json();
            // Compare rates only: updatedAt changes on every tick even when
            // the numbers are identical, which would spam the client.
            const ratesKey = JSON.stringify(json?.rates ?? null);
            if (ratesKey !== last) {
              last = ratesKey;
              push(`data: ${JSON.stringify(json)}\n\n`);
            }
          }
        } catch {
          // keep the stream alive; next tick will retry
        }
        push(": ping\n\n"); // heartbeat every second
      };

      await tick();
      timer = setInterval(tick, 1000);

      req.signal.addEventListener("abort", () => {
        closed = true;
        if (timer) clearInterval(timer);
        try { controller.close(); } catch {}
      });
    },
    cancel() {
      closed = true;
      if (timer) clearInterval(timer);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
