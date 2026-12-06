import { env } from '@/shared/config/env';
import { STORAGE_KEYS } from '@/shared/constants';
import type { Product } from '@/shared/types';
import type {
  AssistantChatRequest,
  StreamEvent,
} from '../types';
import {
  generateAssistantReply,
} from './generateReply';

const sleep = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });

async function* streamMockReply(
  request: AssistantChatRequest,
  products: Product[],
): AsyncGenerator<StreamEvent> {
  const reply = generateAssistantReply({ products, request });
  const conversationId = request.conversationId || `conv-${Date.now()}`;
  const messageId = `assistant-${Date.now()}`;

  yield {
    type: 'meta',
    conversationId,
    messageId,
    intent: reply.intent,
    title: reply.title,
  };

  const chunks = reply.content.match(/\S+\s*/g) || [reply.content];
  for (const chunk of chunks) {
    await sleep(18 + Math.random() * 28);
    yield { type: 'token', content: chunk };
  }

  await sleep(120);
  yield { type: 'blocks', blocks: reply.blocks };
  yield { type: 'done' };
}

async function* streamRemoteReply(
  request: AssistantChatRequest,
): AsyncGenerator<StreamEvent> {
  const token = localStorage.getItem(STORAGE_KEYS.accessToken);
  const response = await fetch(`${env.apiBaseUrl}/ai/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ ...request, stream: true }),
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: unknown } | null;
    const message =
      typeof body?.message === 'string' && body.message.trim()
        ? body.message
        : 'The assistant could not answer right now. Please try again.';
    yield { type: 'error', message };
    return;
  }

  if (!response.body) {
    yield { type: 'error', message: 'Streaming is unavailable from the API.' };
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split('\n');
    buffer = parts.pop() || '';

    for (const line of parts) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith(':')) continue;

      const payload = trimmed.startsWith('data:')
        ? trimmed.slice(5).trim()
        : trimmed;

      if (!payload || payload === '[DONE]') continue;

      try {
        yield JSON.parse(payload) as StreamEvent;
      } catch {
        yield { type: 'token', content: payload };
      }
    }
  }

  yield { type: 'done' };
}

export async function* streamAssistantChat(
  request: AssistantChatRequest,
  products: Product[],
): AsyncGenerator<StreamEvent> {
  if (env.useMock) {
    yield* streamMockReply(request, products);
    return;
  }

  try {
    yield* streamRemoteReply(request);
  } catch (error) {
    yield {
      type: 'error',
      message:
        error instanceof Error
          ? error.message
          : 'Unable to reach the shopping assistant.',
    };
  }
}
