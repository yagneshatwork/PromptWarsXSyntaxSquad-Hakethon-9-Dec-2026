import { NextRequest } from "next/server";
import { runThreeAgentPipeline } from "@/lib/agentPipeline";
import { AgentPipelineError, getDefaultProviderFromEnv } from "@/lib/aiProviders";
import type { PlanStreamEvent } from "@/lib/types";
import { planRequestSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function encodeEvent(event: PlanStreamEvent): Uint8Array {
  return new TextEncoder().encode(`${JSON.stringify(event)}\n`);
}

export async function POST(request: NextRequest) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json(
      {
        code: "VALIDATION_ERROR",
        message: "Invalid request payload. Please check your event details.",
      },
      { status: 400 }
    );
  }

  const parsed = planRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid event brief.";
    return Response.json(
      {
        code: "VALIDATION_ERROR",
        message: firstIssue,
      },
      { status: 400 }
    );
  }

  const { provider: requestedProvider, ...brief } = parsed.data;
  const provider = requestedProvider ?? getDefaultProviderFromEnv();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let closed = false;
      const safeEnqueue = (event: PlanStreamEvent) => {
        if (closed || request.signal.aborted) return;
        try {
          controller.enqueue(encodeEvent(event));
        } catch {
          closed = true;
        }
      };

      try {
        const plan = await runThreeAgentPipeline(
          brief,
          provider,
          {
            onStatus(agent, round, roundLabel, message) {
              safeEnqueue({
                type: "agent_status",
                agent,
                round,
                roundLabel,
                message,
              });
            },
            onTimelineItem(round, item) {
              safeEnqueue({ type: "timeline_item", round, item });
            },
          },
          request.signal
        );

        safeEnqueue({ type: "complete", plan });
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        const pipelineError =
          error instanceof AgentPipelineError
            ? error
            : new AgentPipelineError(
                "API_ERROR",
                "That didn't work. Your details are safe, so try again.",
                true
              );

        safeEnqueue({
          type: "error",
          code: pipelineError.code,
          message: pipelineError.message,
          retryable: pipelineError.retryable,
        });
      } finally {
        if (!closed) {
          closed = true;
          try {
            controller.close();
          } catch {
            // Stream already closed
          }
        }
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
