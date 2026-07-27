import { motion } from 'framer-motion';
import type { SuggestedPrompt } from '../types';
import { SUGGESTED_PROMPTS } from '../utils/generateReply';
import styles from './assistant.module.scss';

interface SuggestedPromptsProps {
  onSelect: (prompt: string) => void;
  disabled?: boolean;
  prompts?: SuggestedPrompt[];
}

export function SuggestedPrompts({
  onSelect,
  disabled,
  prompts = SUGGESTED_PROMPTS,
}: SuggestedPromptsProps) {
  return (
    <div className={styles.suggestions}>
      <p className={styles.suggestionsLabel}>Try asking</p>
      <div className={styles.suggestionList}>
        {prompts.map((item, index) => (
          <motion.button
            key={item.id}
            type="button"
            className={styles.suggestionChip}
            disabled={disabled}
            onClick={() => onSelect(item.prompt)}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 * index, duration: 0.25 }}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
          >
            {item.label}
          </motion.button>
        ))}
      </div>
    </div>
  );
}
