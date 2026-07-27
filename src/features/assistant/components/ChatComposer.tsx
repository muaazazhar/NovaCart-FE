import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { Button, Input } from 'antd';
import { SendOutlined, StopOutlined } from '@ant-design/icons';
import styles from './assistant.module.scss';

interface ChatComposerProps {
  onSend: (message: string) => void;
  onStop?: () => void;
  isStreaming?: boolean;
  disabled?: boolean;
}

export function ChatComposer({
  onSend,
  onStop,
  isStreaming,
  disabled,
}: ChatComposerProps) {
  const [value, setValue] = useState('');

  const submit = () => {
    const next = value.trim();
    if (!next || isStreaming || disabled) return;
    onSend(next);
    setValue('');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    submit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  };

  return (
    <form className={styles.composer} onSubmit={handleSubmit}>
      <Input.TextArea
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask about products, comparisons, or cart ideas…"
        autoSize={{ minRows: 1, maxRows: 4 }}
        disabled={disabled}
        aria-label="Message the shopping assistant"
        className={styles.composerInput}
      />
      {isStreaming ? (
        <Button
          type="default"
          icon={<StopOutlined />}
          onClick={onStop}
          aria-label="Stop generating"
        >
          Stop
        </Button>
      ) : (
        <Button
          type="primary"
          htmlType="submit"
          icon={<SendOutlined />}
          disabled={!value.trim() || disabled}
          aria-label="Send message"
        >
          Send
        </Button>
      )}
    </form>
  );
}
