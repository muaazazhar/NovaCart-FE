import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ChatMessage, Conversation } from '../types';
import { createId, titleFromMessage } from '../utils/generateReply';

const STORAGE_KEY = 'novacart.assistant.conversations';

interface AssistantState {
  isOpen: boolean;
  historyOpen: boolean;
  activeConversationId: string | null;
  conversations: Conversation[];
  isStreaming: boolean;
}

const loadConversations = (): Conversation[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Conversation[];
  } catch {
    return [];
  }
};

const persist = (conversations: Conversation[]) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
};

const initialState: AssistantState = {
  isOpen: false,
  historyOpen: false,
  activeConversationId: null,
  conversations: loadConversations(),
  isStreaming: false,
};

const ensureConversation = (
  state: AssistantState,
  conversationId: string,
  title?: string,
): Conversation => {
  let conversation = state.conversations.find((c) => c.id === conversationId);
  if (!conversation) {
    conversation = {
      id: conversationId,
      title: title || 'New chat',
      preview: '',
      updatedAt: new Date().toISOString(),
      messageCount: 0,
      messages: [],
    };
    state.conversations.unshift(conversation);
  }
  return conversation;
};

const assistantSlice = createSlice({
  name: 'assistant',
  initialState,
  reducers: {
    openAssistant: (state) => {
      state.isOpen = true;
    },
    closeAssistant: (state) => {
      state.isOpen = false;
      state.historyOpen = false;
    },
    toggleAssistant: (state) => {
      state.isOpen = !state.isOpen;
      if (!state.isOpen) state.historyOpen = false;
    },
    setHistoryOpen: (state, action: PayloadAction<boolean>) => {
      state.historyOpen = action.payload;
    },
    startNewConversation: (state) => {
      const conversation: Conversation = {
        id: createId('conv'),
        title: 'New chat',
        preview: '',
        updatedAt: new Date().toISOString(),
        messageCount: 0,
        messages: [],
      };
      state.conversations.unshift(conversation);
      state.activeConversationId = conversation.id;
      state.historyOpen = false;
      persist(state.conversations);
    },
    setActiveConversation: (state, action: PayloadAction<string>) => {
      state.activeConversationId = action.payload;
      state.historyOpen = false;
    },
    deleteConversation: (state, action: PayloadAction<string>) => {
      state.conversations = state.conversations.filter(
        (c) => c.id !== action.payload,
      );
      if (state.activeConversationId === action.payload) {
        state.activeConversationId = state.conversations[0]?.id ?? null;
      }
      persist(state.conversations);
    },
    appendMessage: (
      state,
      action: PayloadAction<{ conversationId: string; message: ChatMessage; title?: string }>,
    ) => {
      const conversation = ensureConversation(
        state,
        action.payload.conversationId,
        action.payload.title,
      );
      conversation.messages.push(action.payload.message);
      conversation.messageCount = conversation.messages.length;
      conversation.updatedAt = new Date().toISOString();
      if (action.payload.message.role === 'user') {
        conversation.title = titleFromMessage(action.payload.message.content);
        conversation.preview = action.payload.message.content;
      } else if (action.payload.message.content) {
        conversation.preview = action.payload.message.content.slice(0, 120);
      }
      state.activeConversationId = conversation.id;
      persist(state.conversations);
    },
    patchMessage: (
      state,
      action: PayloadAction<{
        conversationId: string;
        messageId: string;
        patch: Partial<ChatMessage>;
      }>,
    ) => {
      const conversation = state.conversations.find(
        (c) => c.id === action.payload.conversationId,
      );
      if (!conversation) return;
      const message = conversation.messages.find(
        (m) => m.id === action.payload.messageId,
      );
      if (!message) return;
      Object.assign(message, action.payload.patch);
      conversation.updatedAt = new Date().toISOString();
      if (message.role === 'assistant' && message.content) {
        conversation.preview = message.content.slice(0, 120);
      }
      persist(state.conversations);
    },
    appendToken: (
      state,
      action: PayloadAction<{
        conversationId: string;
        messageId: string;
        token: string;
      }>,
    ) => {
      const conversation = state.conversations.find(
        (c) => c.id === action.payload.conversationId,
      );
      if (!conversation) return;
      const message = conversation.messages.find(
        (m) => m.id === action.payload.messageId,
      );
      if (!message) return;
      message.content += action.payload.token;
      message.status = 'streaming';
      conversation.updatedAt = new Date().toISOString();
      persist(state.conversations);
    },
    setStreaming: (state, action: PayloadAction<boolean>) => {
      state.isStreaming = action.payload;
    },
    clearAllConversations: (state) => {
      state.conversations = [];
      state.activeConversationId = null;
      persist(state.conversations);
    },
  },
});

export const {
  openAssistant,
  closeAssistant,
  toggleAssistant,
  setHistoryOpen,
  startNewConversation,
  setActiveConversation,
  deleteConversation,
  appendMessage,
  patchMessage,
  appendToken,
  setStreaming,
  clearAllConversations,
} = assistantSlice.actions;

export const assistantReducer = assistantSlice.reducer;
