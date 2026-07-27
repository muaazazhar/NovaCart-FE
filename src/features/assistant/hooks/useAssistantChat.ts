import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { useGetProductsQuery } from '@/features/product/api/productApi';
import type { Product } from '@/shared/types';
import {
  appendMessage,
  appendToken,
  patchMessage,
  setStreaming,
} from '../slice/assistantSlice';
import type { ChatMessage } from '../types';
import {
  createAssistantPlaceholder,
  createId,
  createUserMessage,
} from '../utils/generateReply';
import { streamAssistantChat } from '../utils/streamChat';

const EMPTY_PRODUCTS: Product[] = [];
const EMPTY_MESSAGES: ChatMessage[] = [];

export function useAssistantChat() {
  const dispatch = useAppDispatch();
  const { activeConversationId, conversations, isStreaming, isOpen } =
    useAppSelector((state) => state.assistant);
  const cartItems = useAppSelector((state) => state.cart.items);
  const abortRef = useRef(false);
  const activeIdRef = useRef<string | null>(activeConversationId);
  const productsRef = useRef<Product[]>(EMPTY_PRODUCTS);
  const streamingRef = useRef(isStreaming);

  const { data: productsData } = useGetProductsQuery({ pageSize: 100 });
  const products = productsData?.data ?? EMPTY_PRODUCTS;

  useEffect(() => {
    activeIdRef.current = activeConversationId;
  }, [activeConversationId]);

  useEffect(() => {
    productsRef.current = products;
  }, [products]);

  useEffect(() => {
    streamingRef.current = isStreaming;
  }, [isStreaming]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeConversationId) ?? null,
    [conversations, activeConversationId],
  );

  const messages = activeConversation?.messages ?? EMPTY_MESSAGES;
  const messagesRef = useRef(messages);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    abortRef.current = false;
    return () => {
      abortRef.current = true;
    };
  }, []);

  const sendMessage = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || streamingRef.current) return;

      const conversationId = activeIdRef.current || createId('conv');
      activeIdRef.current = conversationId;

      const userMessage = createUserMessage(text);
      dispatch(
        appendMessage({
          conversationId,
          message: userMessage,
        }),
      );

      const assistantMessage = createAssistantPlaceholder();
      const assistantId = assistantMessage.id;

      dispatch(
        appendMessage({
          conversationId,
          message: assistantMessage,
        }),
      );
      dispatch(setStreaming(true));
      abortRef.current = false;

      try {
        for await (const event of streamAssistantChat(
          {
            message: text,
            conversationId,
            cartProductIds: cartItems.map((item) => item.productId),
          },
          productsRef.current,
        )) {
          if (abortRef.current) break;

          if (event.type === 'meta') {
            dispatch(
              patchMessage({
                conversationId,
                messageId: assistantId,
                patch: { intent: event.intent },
              }),
            );
            continue;
          }

          if (event.type === 'token') {
            dispatch(
              appendToken({
                conversationId,
                messageId: assistantId,
                token: event.content,
              }),
            );
            continue;
          }

          if (event.type === 'blocks') {
            dispatch(
              patchMessage({
                conversationId,
                messageId: assistantId,
                patch: { blocks: event.blocks },
              }),
            );
            continue;
          }

          if (event.type === 'error') {
            dispatch(
              patchMessage({
                conversationId,
                messageId: assistantId,
                patch: {
                  content:
                    event.message ||
                    'Something went wrong while generating a reply.',
                  status: 'error',
                },
              }),
            );
            break;
          }

          if (event.type === 'done') {
            dispatch(
              patchMessage({
                conversationId,
                messageId: assistantId,
                patch: { status: 'complete' },
              }),
            );
          }
        }
      } finally {
        dispatch(setStreaming(false));
      }
    },
    [cartItems, dispatch],
  );

  const stopStreaming = useCallback(() => {
    abortRef.current = true;
    dispatch(setStreaming(false));
    const conversationId = activeIdRef.current;
    if (!conversationId) return;

    const last = messagesRef.current[messagesRef.current.length - 1];
    if (last?.role === 'assistant' && last.status === 'streaming') {
      dispatch(
        patchMessage({
          conversationId,
          messageId: last.id,
          patch: { status: 'complete' },
        }),
      );
    }
  }, [dispatch]);

  return {
    isOpen,
    isStreaming,
    messages,
    activeConversation,
    conversations,
    sendMessage,
    stopStreaming,
  };
}
