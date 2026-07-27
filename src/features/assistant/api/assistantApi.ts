import { baseApi } from '@/app/api/baseApi';
import type {
  AssistantChatRequest,
  AssistantChatResponse,
  ConversationSummary,
} from '../types';

export const assistantApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    sendAssistantMessage: builder.mutation<
      AssistantChatResponse,
      AssistantChatRequest
    >({
      query: (body) => ({
        url: '/assistant/chat',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Assistant'],
    }),
    getAssistantConversations: builder.query<ConversationSummary[], void>({
      query: () => '/assistant/conversations',
      providesTags: ['Assistant'],
    }),
  }),
});

export const {
  useSendAssistantMessageMutation,
  useGetAssistantConversationsQuery,
} = assistantApi;
