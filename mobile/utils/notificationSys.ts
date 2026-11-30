
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

// Permite exibir notificações mesmo com o aplicativo aberto.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

type PostReminder = {
  id: string;
  title: string;
  date: string;
  status: string;
};

const REMINDER_SOURCE = 'contentflow-post-reminder';
const STORAGE_PREFIX = '@contentflow/notified-post';

let isScheduling = false;

// Retorna a data no formato AAAA-MM-DD, usando o horário local.
function getLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export async function schedulePostReminders(posts: PostReminder[]) {
  if (isScheduling) return;

  isScheduling = true;

  try {
    // Verifica a permissão de notificações.
    let permission = await Notifications.getPermissionsAsync();

    if (!permission.granted) {
      permission = await Notifications.requestPermissionsAsync();
    }

    if (!permission.granted) {
      console.log('Permissão para notificações não concedida.');
      return;
    }

    // Calcula hoje e amanhã no horário local.
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayKey = getLocalDateKey(today);
    const tomorrowKey = getLocalDateKey(tomorrow);

    // Remove notificações antigas que ainda estavam agendadas.
    const scheduled =
      await Notifications.getAllScheduledNotificationsAsync();

    for (const notification of scheduled) {
      if (notification.content.data?.source === REMINDER_SOURCE) {
        await Notifications.cancelScheduledNotificationAsync(
          notification.identifier
        );
      }
    }

    let sentCount = 0;

    for (const post of posts) {
      // Ignora posts já publicados.
      if (post.status === 'Postado') continue;

      const publicationDate = new Date(post.date);

      if (Number.isNaN(publicationDate.getTime())) continue;

      const publicationKey = getLocalDateKey(publicationDate);

      // Só considera publicações de hoje ou amanhã.
      if (
        publicationKey !== todayKey &&
        publicationKey !== tomorrowKey
      ) {
        continue;
      }

      // Identifica o post pela ID e pela data de publicação.
      const storageKey =
        `${STORAGE_PREFIX}:${post.id}:${publicationKey}`;

      // Evita enviar novamente a mesma notificação.
      const alreadyNotified = await AsyncStorage.getItem(storageKey);

      if (alreadyNotified) continue;

      const when =
        publicationKey === todayKey ? 'hoje' : 'amanhã';

      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Seu post está chegando! 🔔',
          body: `O post "${post.title}" está programado para ${when}.`,
          sound: 'default',
          data: {
            source: REMINDER_SOURCE,
            postId: post.id,
            publicationDate: publicationKey,
          },
        },
        trigger: null,
      });

      // Registra que a notificação já foi enviada.
      await AsyncStorage.setItem(storageKey, 'true');

      sentCount++;

      console.log(
        `Notificação enviada para "${post.title}" (${when}).`
      );
    }

    console.log(
      `${sentCount} novas notificações enviadas.`
    );

  } catch (error) {
    console.error(
      'Erro ao enviar notificações dos posts:',
      error
    );
  } finally {
    isScheduling = false;
  }
}
