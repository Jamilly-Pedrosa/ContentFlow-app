
import { useEffect, useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';

import {
  Pressable,
  ScrollView,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';

import {
  BellIcon,
  CalendarIcon,
  CheckCircleIcon,
  LightbulbIcon,
  CheckIcon,
  XIcon,
} from 'phosphor-react-native';

import api from '../../utils/api';
import { getToken } from '../../utils/tokenServie';

type NotificationType = 'post' | 'idea' | 'success';

type NotificationItem = {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  type: NotificationType;
  read: boolean;
};

type NotificationFilter = 'all' | 'unread';

type ApiNotification = {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
};

type NotificationsResponse = {
  notifications: ApiNotification[];
  unreadCount: number;
};

function formatDate(date: string) {
  const notificationDate = new Date(date);

  if (Number.isNaN(notificationDate.getTime())) {
    return '';
  }

  const now = new Date();

  const difference = now.getTime() - notificationDate.getTime();

  const minutes = Math.floor(difference / 60000);
  const hours = Math.floor(difference / 3600000);
  const days = Math.floor(difference / 86400000);

  if (minutes < 1) return 'Agora';
  if (minutes < 60) return `Há ${minutes} minutos`;
  if (hours < 24) return `Há ${hours} horas`;
  if (days === 1) return 'Ontem';
  if (days < 7) return `Há ${days} dias`;

  return notificationDate.toLocaleDateString('pt-BR');
}

function mapNotificationType(type: string): NotificationType {
  const normalizedType = type.toLowerCase();

  if (normalizedType.includes('idea')) {
    return 'idea';
  }

  if (
    normalizedType.includes('success') ||
    normalizedType.includes('published') ||
    normalizedType.includes('created')
  ) {
    return 'success';
  }

  return 'post';
}

function NotificationIcon({
  type,
}: {
  type: NotificationType;
}) {
  const iconProps = {
    size: 22,
    color: '#7C3AED',
    weight: 'regular' as const,
  };

  switch (type) {
    case 'post':
      return <CalendarIcon {...iconProps} />;

    case 'idea':
      return <LightbulbIcon {...iconProps} />;

    case 'success':
      return <CheckCircleIcon {...iconProps} />;
  }
}

function NotificationCard({
  notification,
  onPress,
}: {
  notification: NotificationItem;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${notification.title}. ${notification.message}`}
      className={`flex-row px-4 py-4 border-t border-gray-100 ${
        notification.read ? 'bg-white' : 'bg-[#F8F7FF]'
      }`}
    >
      <View className="w-10 h-10 rounded-xl bg-[#EDE9FE] items-center justify-center">
        <NotificationIcon type={notification.type} />
      </View>

      <View className="flex-1 ml-3">
        <View className="flex-row items-center justify-between">
          <Text className="text-sm font-bold text-[#1A1A1A] flex-1">
            {notification.title}
          </Text>

          {!notification.read && (
            <View className="w-2 h-2 rounded-full bg-[#7C3AED] ml-2" />
          )}
        </View>

        <Text className="text-xs text-gray-500 mt-1 leading-4">
          {notification.message}
        </Text>

        <Text className="text-[10px] text-gray-400 mt-2">
          {notification.createdAt}
        </Text>
      </View>
    </Pressable>
  );
}

export default function NotificationDropdown() {
  const [visible, setVisible] = useState(false);

  const [filter, setFilter] = useState<NotificationFilter>('all');

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState(false);

  const [updating, setUpdating] = useState(false);

  // BUSCAR NOTIFICAÇÕES NA API
  const fetchNotifications = useCallback(async (showLoading = false) => {
    try {
      if (showLoading) {
        setLoading(true);
      }

      setError(false);

      const token = await getToken();

      if (!token) {
        throw new Error('Token não encontrado.');
      }

      const response = await api.get<NotificationsResponse>(
        '/notifications',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const formattedNotifications = (
        response.data.notifications ?? []
      ).map((notification) => ({
        id: notification.id,
        title: notification.title,
        message: notification.message,
        createdAt: formatDate(notification.createdAt),
        type: mapNotificationType(notification.type),
        read: notification.read,
      }));

      setNotifications(formattedNotifications);

    } catch (error) {
      console.error('Erro ao buscar notificações:', error);
      setError(true);

    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  }, []);

  // ATUALIZA AUTOMATICAMENTE QUANDO A HOME RECEBE FOCO
  useFocusEffect(
    useCallback(() => {
      // Busca assim que entrar na tela
      fetchNotifications(true);

      // Atualiza a cada 30 segundos
      const interval = setInterval(() => {
        fetchNotifications(false);
      }, 30000);

      // Limpa o intervalo quando sair da tela
      return () => {
        clearInterval(interval);
      };
    }, [fetchNotifications])
  );

  // ATUALIZA TAMBÉM QUANDO ABRIR O DROPDOWN
  useEffect(() => {
    if (visible) {
      fetchNotifications(true);
    }
  }, [visible, fetchNotifications]);

  const unreadCount = notifications.filter(
    (notification) => !notification.read
  ).length;

  const filteredNotifications = notifications.filter((notification) => {
    if (filter === 'unread') {
      return !notification.read;
    }

    return true;
  });

  // MARCAR UMA NOTIFICAÇÃO COMO LIDA
  async function markAsRead(id: string) {
    const notification = notifications.find(
      (item) => item.id === id
    );

    if (!notification || notification.read || updating) {
      return;
    }

    try {
      setUpdating(true);

      const token = await getToken();

      await api.patch(
        `/notifications/${id}/read`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setNotifications((previous) =>
        previous.map((item) =>
          item.id === id
            ? { ...item, read: true }
            : item
        )
      );

    } catch (error) {
      console.error('Erro ao marcar notificação como lida:', error);

    } finally {
      setUpdating(false);
    }
  }

  // MARCAR TODAS COMO LIDAS
  async function markAllAsRead() {
    if (unreadCount === 0 || updating) {
      return;
    }

    try {
      setUpdating(true);

      const token = await getToken();

      await api.patch(
        '/notifications/read-all',
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          read: true,
        }))
      );

    } catch (error) {
      console.error('Erro ao marcar todas como lidas:', error);

    } finally {
      setUpdating(false);
    }
  }

  function closeDropdown() {
    setVisible(false);
    setFilter('all');
  }

  return (
    <View className="relative z-50">

      {/* BOTÃO DO SINO */}
      <Pressable
        onPress={() => setVisible((previous) => !previous)}
        className="relative p-1"
        accessibilityRole="button"
        accessibilityLabel={`Notificações. ${unreadCount} não lidas`}
      >
        <BellIcon
          size={28}
          color="#111827"
          weight="regular"
        />

        {/* BOLINHA DE NOTIFICAÇÃO */}
        {unreadCount > 0 && (
          <View className="absolute top-0 right-0 w-3 h-3 rounded-full bg-[#7C3AED] border-2 border-white" />
        )}
      </Pressable>

      {/* DROPDOWN */}
      {visible && (
        <View
          className="absolute right-0 top-11 bg-white rounded-2xl border border-gray-100"
          style={{
            width: 310,
            maxHeight: 390,
            zIndex: 50,
            elevation: 12,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 5 },
            shadowOpacity: 0.12,
            shadowRadius: 12,
          }}
        >

          {/* CABEÇALHO */}
          <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-100">
            <View>
              <Text className="text-base font-bold text-[#1A1A1A]">
                Notificações
              </Text>

              <Text className="text-xs text-gray-500 mt-1">
                {unreadCount} não lida(s)
              </Text>
            </View>

            <Pressable
              onPress={closeDropdown}
              hitSlop={10}
            >
              <XIcon size={20} color="#6B7280" />
            </Pressable>
          </View>

          {/* FILTROS E AÇÕES */}
          <View className="px-4 py-3 gap-3">
            <View className="flex-row items-center gap-4">

              <Pressable onPress={() => setFilter('all')}>
                <Text
                  className={`text-xs font-semibold ${
                    filter === 'all'
                      ? 'text-[#7C3AED]'
                      : 'text-gray-500'
                  }`}
                >
                  Todas
                </Text>
              </Pressable>

              <Pressable onPress={() => setFilter('unread')}>
                <Text
                  className={`text-xs font-semibold ${
                    filter === 'unread'
                      ? 'text-[#7C3AED]'
                      : 'text-gray-500'
                  }`}
                >
                  Não lidas
                </Text>
              </Pressable>

            </View>

            {unreadCount > 0 && (
              <Pressable
                onPress={markAllAsRead}
                disabled={updating}
                className="flex-row items-center justify-end"
              >
                <CheckIcon size={15} color="#7C3AED" />

                <Text className="text-xs text-[#7C3AED] font-semibold ml-1">
                  Marcar todas como lidas
                </Text>
              </Pressable>
            )}
          </View>

          {/* LISTA */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
          >
            {loading ? (
              <View className="items-center py-10">
                <ActivityIndicator color="#7C3AED" />

                <Text className="text-gray-500 mt-3 text-sm">
                  Carregando notificações...
                </Text>
              </View>

            ) : error ? (
              <View className="items-center py-10 px-4">
                <Text className="text-gray-500 text-sm text-center">
                  Não foi possível carregar as notificações.
                </Text>

                <Pressable
                  onPress={() => fetchNotifications(true)}
                  className="mt-3"
                >
                  <Text className="text-[#7C3AED] font-semibold text-sm">
                    Tentar novamente
                  </Text>
                </Pressable>
              </View>

            ) : filteredNotifications.length === 0 ? (
              <View className="items-center py-10 px-4">
                <BellIcon size={32} color="#9CA3AF" />

                <Text className="text-gray-500 mt-3 text-sm text-center">
                  {filter === 'unread'
                    ? 'Você não possui notificações não lidas.'
                    : 'Nenhuma notificação por enquanto.'}
                </Text>
              </View>

            ) : (
              filteredNotifications.map((notification) => (
                <NotificationCard
                  key={notification.id}
                  notification={notification}
                  onPress={() => markAsRead(notification.id)}
                />
              ))
            )}
          </ScrollView>

          {/* RODAPÉ */}
          <View className="border-t border-gray-100 px-4 py-3">
            <Pressable onPress={closeDropdown}>
              <Text className="text-center text-sm font-semibold text-[#7C3AED]">
                Fechar
              </Text>
            </Pressable>
          </View>

        </View>
      )}
    </View>
  );
}
