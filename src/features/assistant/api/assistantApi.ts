import { baseApi } from '@/app/api/baseApi';
import { unwrapItem } from '@/shared/api/normalize';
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
        url: '/ai/chat',
        method: 'POST',
        body,
      }),
      transformResponse: (response: unknown) =>
        unwrapItem<AssistantChatResponse>(response),
      invalidatesTags: ['Assistant'],
    }),
    getAssistantConversations: builder.query<ConversationSummary[], void>({
      queryFn: () => ({ data: [] }),
      providesTags: ['Assistant'],
    }),
  }),
});

export const {
  useSendAssistantMessageMutation,
  useGetAssistantConversationsQuery,
} = assistantApi;
