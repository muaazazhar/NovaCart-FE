import { useEffect } from 'react';
import { Button, Drawer } from 'antd';
import {
  HistoryOutlined,
  PlusOutlined,
  RobotOutlined,
} from '@ant-design/icons';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery';
import {
  closeAssistant,
  setHistoryOpen,
  startNewConversation,
} from '../slice/assistantSlice';
import { useAssistantChat } from '../hooks/useAssistantChat';
import { useAutoScroll } from '../hooks/useAutoScroll';
import { ChatComposer } from './ChatComposer';
import { ChatMessageBubble } from './ChatMessageBubble';
import { ConversationHistory } from './ConversationHistory';
import { SuggestedPrompts } from './SuggestedPrompts';
import styles from './assistant.module.scss';

export function AssistantPanel() {
  const dispatch = useAppDispatch();
  const historyOpen = useAppSelector((state) => state.assistant.historyOpen);
  const isMobile = useMediaQuery('(max-width: 767px)');
  const {
    isOpen,
    isStreaming,
    messages,
    activeConversation,
    conversations,
    sendMessage,
    stopStreaming,
  } = useAssistantChat();

  const scrollRef = useAutoScroll(
    [
      messages.map((m) => `${m.id}:${m.content.length}:${m.status}`).join('|'),
      isOpen,
    ],
    isOpen,
  );

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dispatch(closeAssistant());
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dispatch, isOpen]);

  const panel = (
    <motion.div
      className={styles.panel}
      initial={
        isMobile ? { y: 24, opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }
      }
      animate={
        isMobile ? { y: 0, opacity: 1 } : { opacity: 1, y: 0, scale: 1 }
      }
      exit={
        isMobile ? { y: 24, opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }
      }
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      role="dialog"
      aria-modal="true"
      aria-label="NovaCart shopping assistant"
    >
      <header className={styles.panelHeader}>
        <div className={styles.panelBrand}>
          <span className={styles.panelIcon}>
            <RobotOutlined />
          </span>
          <div>
            <h2>Shopping Assistant</h2>
            <p>Find, compare, and complete your cart</p>
          </div>
        </div>
        <div className={styles.panelActions}>
          <Button
            type="text"
            icon={<HistoryOutlined />}
            onClick={() => dispatch(setHistoryOpen(!historyOpen))}
            aria-label="Toggle conversation history"
          />
          <Button
            type="text"
            icon={<PlusOutlined />}
            onClick={() => dispatch(startNewConversation())}
            aria-label="Start a new conversation"
          />
          <Button
            type="text"
            onClick={() => dispatch(closeAssistant())}
            aria-label="Close assistant"
          >
            Esc
          </Button>
        </div>
      </header>

      <div className={styles.panelBody}>
        <AnimatePresence initial={false}>
          {historyOpen ? (
            <motion.div
              key="history"
              className={styles.historyPane}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
            >
              <ConversationHistory
                conversations={conversations}
                activeId={activeConversation?.id ?? null}
                onClose={() => dispatch(setHistoryOpen(false))}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className={styles.chatPane}>
          <div className={styles.messages} ref={scrollRef}>
            {messages.length === 0 ? (
              <div className={styles.emptyIntro}>
                <h3 className={styles.emptyTitle}>What are you shopping for?</h3>
                <p className={styles.emptyCopy}>
                  I can search the catalog, compare products, answer product
                  questions, and suggest cart add-ons.
                </p>
                <SuggestedPrompts
                  onSelect={sendMessage}
                  disabled={isStreaming}
                />
              </div>
            ) : (
              messages.map((message) => (
                <ChatMessageBubble key={message.id} message={message} />
              ))
            )}
          </div>

          {messages.length > 0 ? (
            <div className={styles.quickRow}>
              <SuggestedPrompts
                onSelect={sendMessage}
                disabled={isStreaming}
                prompts={[
                  {
                    id: 'q1',
                    label: 'Compare top sneakers',
                    prompt:
                      'Compare the Trail Knit Sneaker and the Ridge Hiking Boot',
                    intent: 'compare',
                  },
                  {
                    id: 'q2',
                    label: 'Complete my cart',
                    prompt: 'What should I add to finish my cart?',
                    intent: 'cart',
                  },
                ]}
              />
            </div>
          ) : null}

          <ChatComposer
            onSend={sendMessage}
            onStop={stopStreaming}
            isStreaming={isStreaming}
          />
        </div>
      </div>
    </motion.div>
  );

  if (isMobile) {
    return (
      <Drawer
        open={isOpen}
        onClose={() => dispatch(closeAssistant())}
        placement="bottom"
        height="92vh"
        closable={false}
        className={styles.mobileDrawer}
        styles={{ body: { padding: 0, background: 'transparent' } }}
        destroyOnClose={false}
      >
        {panel}
      </Drawer>
    );
  }

  return (
    <AnimatePresence>
      {isOpen ? (
        <div className={styles.panelAnchor} key="assistant-panel">
          {panel}
        </div>
      ) : null}
    </AnimatePresence>
  );
}
