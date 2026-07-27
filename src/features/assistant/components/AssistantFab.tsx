import { FloatButton, Tooltip } from 'antd';
import { CommentOutlined, CloseOutlined } from '@ant-design/icons';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { toggleAssistant } from '../slice/assistantSlice';
import styles from './assistant.module.scss';

export function AssistantFab() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector((state) => state.assistant.isOpen);

  return (
    <div className={styles.fabWrap}>
      <Tooltip
        title={isOpen ? 'Close assistant' : 'Shopping assistant'}
        placement="left"
      >
        <motion.div
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
        >
          <FloatButton
            type="primary"
            icon={
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={isOpen ? 'close' : 'open'}
                  initial={{ opacity: 0, rotate: -40, scale: 0.7 }}
                  animate={{ opacity: 1, rotate: 0, scale: 1 }}
                  exit={{ opacity: 0, rotate: 40, scale: 0.7 }}
                  transition={{ duration: 0.18 }}
                  style={{ display: 'inline-flex' }}
                >
                  {isOpen ? <CloseOutlined /> : <CommentOutlined />}
                </motion.span>
              </AnimatePresence>
            }
            onClick={() => dispatch(toggleAssistant())}
            className={styles.fab}
            aria-label={isOpen ? 'Close shopping assistant' : 'Open shopping assistant'}
          />
        </motion.div>
      </Tooltip>
    </div>
  );
}
