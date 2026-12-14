import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

// Thông báo cục bộ nhắc hạn trả sách (không cần server, không cần push).
// Chỉ chạy trên Android/iOS; Expo Web bỏ qua.
const isNative = Platform.OS !== 'web';
const CHANNEL_ID = 'due-reminders';
const REMINDER_TYPE = 'due-reminder';
const REMIND_HOUR = 8; // 8:00 sáng

if (isNative) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

const ensurePermission = async () => {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Nhắc hạn trả sách',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const current = await Notifications.getPermissionsAsync();

  if (current.granted) return true;
  if (!current.canAskAgain) return false;

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
};

// Huỷ các thông báo nhắc hạn do ứng dụng tạo (không đụng thông báo khác)
export const cancelDueReminders = async () => {
  if (!isNative) return;

  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();

    await Promise.all(
      scheduled
        .filter((item) => item.content?.data?.type === REMINDER_TYPE)
        .map((item) =>
          Notifications.cancelScheduledNotificationAsync(item.identifier)
        )
    );
  } catch (error) {
    // Không để lỗi thông báo làm hỏng luồng chính
  }
};

const buildReminderDate = (dueDate, daysBefore) => {
  const date = new Date(dueDate);

  if (Number.isNaN(date.getTime())) return null;

  date.setDate(date.getDate() - daysBefore);
  date.setHours(REMIND_HOUR, 0, 0, 0);

  return date;
};

// Đặt lại toàn bộ nhắc hạn theo danh sách phiếu mượn hiện tại.
// items: [{ id, title, dueDate }] của các phiếu đang mượn (active).
// Trả về số thông báo đã đặt, hoặc -1 nếu chưa được cấp quyền.
export const syncDueReminders = async (items) => {
  if (!isNative) return 0;

  try {
    const granted = await ensurePermission();

    if (!granted) return -1;

    await cancelDueReminders();

    const now = Date.now();
    let count = 0;

    for (const item of items) {
      const plans = [
        {
          daysBefore: 1,
          body: `Sách "${item.title}" sẽ đến hạn trả vào ngày mai.`,
        },
        {
          daysBefore: 0,
          body: `Hôm nay là hạn trả sách "${item.title}".`,
        },
      ];

      for (const plan of plans) {
        const when = buildReminderDate(item.dueDate, plan.daysBefore);

        if (!when || when.getTime() <= now) continue;

        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Nhắc hạn trả sách',
            body: plan.body,
            data: { type: REMINDER_TYPE, recordId: item.id },
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DATE,
            date: when,
            channelId: CHANNEL_ID,
          },
        });

        count += 1;
      }
    }

    return count;
  } catch (error) {
    return 0;
  }
};
