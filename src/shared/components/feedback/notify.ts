import { message } from 'antd';
import type { ArgsProps } from 'antd/es/message';

const defaultDuration = 3;

const baseConfig: Partial<ArgsProps> = {
  duration: defaultDuration,
};

export const notify = {
  success: (content: string, config?: ArgsProps) =>
    message.success({ ...baseConfig, ...config, content }),

  error: (content: string, config?: ArgsProps) =>
    message.error({ ...baseConfig, ...config, content }),

  info: (content: string, config?: ArgsProps) =>
    message.info({ ...baseConfig, ...config, content }),

  dismiss: () => message.destroy(),
};
