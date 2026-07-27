import { Link } from 'react-router-dom';
import { Button, Skeleton } from 'antd';
import {
  BellOutlined,
  CheckOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import {
  useGetNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from '@/features/catalog/api/catalogApi';
import { PageHeader } from '@/shared/components/ui/PageHeader';
import { EmptyState } from '@/shared/components/ui/EmptyState';
import { ErrorState } from '@/shared/components/ui/ErrorState';
import { PageMeta } from '@/shared/components/seo/PageMeta';
import { notify } from '@/shared/components/feedback/notify';
import type { NotificationItem } from '@/shared/types';
import styles from './notificationsPage.module.scss';

dayjs.extend(relativeTime);

export default function NotificationsPage() {
  const {
    data: notifications,
    isLoading,
    isError,
    refetch,
  } = useGetNotificationsQuery();

  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead, { isLoading: markingAll }] = useMarkAllNotificationsReadMutation();

  const unreadCount = notifications?.filter((item) => !item.read).length ?? 0;

  const handleMarkRead = async (item: NotificationItem) => {
    if (item.read) return;
    try {
      await markRead(item.id).unwrap();
    } catch {
      notify.error('Could not mark notification as read');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllRead().unwrap();
      notify.success('All notifications marked as read');
    } catch {
      notify.error('Could not update notifications');
    }
  };

  return (
    <>
      <PageMeta
        title="Notifications"
        description="Order updates, promotions, and account alerts from NovaCart."
      />

      <div className="container section">
        <PageHeader
          title="Notifications"
          description={
            unreadCount
              ? `${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}.`
              : 'You are all caught up.'
          }
        />

        <div className={styles.toolbar}>
          <p className="text-muted">
            {notifications?.length ?? 0} total
          </p>
          {unreadCount > 0 ? (
            <Button
              icon={<CheckOutlined />}
              onClick={() => void handleMarkAllRead()}
              loading={markingAll}
            >
              Mark all as read
            </Button>
          ) : null}
        </div>

        {isError ? (
          <ErrorState onRetry={refetch} />
        ) : isLoading ? (
          <div className={styles.list}>
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={`notif-skeleton-${index}`} active paragraph={{ rows: 2 }} />
            ))}
          </div>
        ) : !notifications?.length ? (
          <EmptyState
            icon={<BellOutlined />}
            title="No notifications"
            description="When something important happens, you will see it here."
          />
        ) : (
          <div className={styles.list}>
            {notifications.map((item) => {
              const content = (
                <article
                  className={`${styles.item}${item.read ? '' : ` ${styles.itemUnread}`}`}
                >
                  <div className={styles.itemBody}>
                    <h2 className={styles.itemTitle}>{item.title}</h2>
                    <p className={styles.itemMessage}>{item.message}</p>
                    <div className={styles.itemMeta}>
                      <span className={styles.typeBadge}>{item.type}</span>
                      <span className={styles.itemDate}>
                        {dayjs(item.createdAt).fromNow()}
                      </span>
                    </div>
                  </div>
                  {!item.read ? (
                    <Button size="small" onClick={() => void handleMarkRead(item)}>
                      Mark read
                    </Button>
                  ) : null}
                </article>
              );

              return item.href ? (
                <Link
                  key={item.id}
                  to={item.href}
                  onClick={() => void handleMarkRead(item)}
                  style={{ color: 'inherit' }}
                >
                  {content}
                </Link>
              ) : (
                <div key={item.id}>{content}</div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
