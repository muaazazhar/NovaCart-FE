import { motion } from 'framer-motion';
import styles from './assistant.module.scss';

export function TypingIndicator() {
  return (
    <div className={styles.typing} aria-label="Assistant is typing" role="status">
      {[0, 1, 2].map((index) => (
        <motion.span
          key={index}
          className={styles.typingDot}
          animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            delay: index * 0.15,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}
