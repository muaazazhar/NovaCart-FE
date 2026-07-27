import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { Button, Empty, Popconfirm } from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { useAppDispatch } from '@/app/store';
import {
  clearAllConversations,
  deleteConversation,
  setActiveConversation,
  startNewConversation,
} from '../slice/assistantSlice';
import type { Conversation } from '../types';
import styles from './assistant.module.scss';

dayjs.extend(relativeTime);

interface ConversationHistoryProps {
  conversations: Conversation[];
  activeId: string | null;
  onClose?: () => void;
}

export function ConversationHistory({
  conversations,
  activeId,
  onClose,
}: ConversationHistoryProps) {
  const dispatch = useAppDispatch();

  return (
    <aside className={styles.history} aria-label="Conversation history">
      <div className={styles.historyHeader}>
        <h3>History</h3>
        <Button
          type="primary"
          size="small"
          icon={<PlusOutlined />}
          onClick={() => {
            dispatch(startNewConversation());
            onClose?.();
          }}
        >
          New
        </Button>
      </div>

      {conversations.length === 0 ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="No conversations yet"
          className={styles.historyEmpty}
        />
      ) : (
        <ul className={styles.historyList}>
          {conversations.map((conversation) => (
            <li key={conversation.id}>
              <button
                type="button"
                className={`${styles.historyItem} ${
                  conversation.id === activeId ? styles.historyItemActive : ''
                }`}
                onClick={() => {
                  dispatch(setActiveConversation(conversation.id));
                  onClose?.();
                }}
              >
                <span className={styles.historyTitle}>{conversation.title}</span>
                <span className={styles.historyMeta}>
                  {dayjs(conversation.updatedAt).fromNow()}
                </span>
              </button>
              <Popconfirm
                title="Delete this conversation?"
                onConfirm={() => dispatch(deleteConversation(conversation.id))}
                okText="Delete"
                cancelText="Cancel"
              >
                <button
                  type="button"
                  className={styles.historyDelete}
                  aria-label={`Delete ${conversation.title}`}
                >
                  <DeleteOutlined />
                </button>
              </Popconfirm>
            </li>
          ))}
        </ul>
      )}

      {conversations.length > 0 ? (
        <Popconfirm
          title="Clear all conversations?"
          onConfirm={() => dispatch(clearAllConversations())}
          okText="Clear"
          cancelText="Cancel"
        >
          <Button type="link" danger size="small" className={styles.clearAll}>
            Clear all
          </Button>
        </Popconfirm>
      ) : null}
    </aside>
  );
}
