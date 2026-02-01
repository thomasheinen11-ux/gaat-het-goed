import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

export async function scheduleReminder(dueAt: string | Date) {
  const dueDate = typeof dueAt === 'string' ? new Date(dueAt) : dueAt;
  if (Number.isNaN(dueDate.getTime())) return null;

  const reminderTime = new Date(dueDate.getTime() - TWO_HOURS_MS);
  if (reminderTime <= new Date()) return null;

  await Notifications.cancelAllScheduledNotificationsAsync();

  return Notifications.scheduleNotificationAsync({
    content: {
      title: 'Geen bevestiging ontvangen',
      body: "Tik op 'Het gaat goed' wanneer je kunt.",
    },
    trigger: reminderTime,
  });
}

export async function clearReminders() {
  return Notifications.cancelAllScheduledNotificationsAsync();
}
