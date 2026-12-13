/** Compatibility barrel for the split notification types + persistence modules. */
export type { CenterNotice, NoticeCategory, PushNoticeInput } from './notificationTypes';
export {
  clearNotifications,
  dismissNotification,
  loadNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  pushNotification,
  unreadCount,
} from './notificationPersistence';
