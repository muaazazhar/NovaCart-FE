import { message } from 'antd';

export interface AppToasterProps {
  maxCount?: number;
  top?: number;
}

export function AppToaster({ maxCount = 3, top = 24 }: AppToasterProps) {
  message.config({ maxCount, top });
  return null;
}
