import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import MatchItem from '../../components/MatchItem';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import api from '../../services/api';
import { colors, radius, spacing } from '../../theme/colors';

export default function ChatListScreen() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const nav = useNavigation();
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const { data } = await api.get('/api/chats');
      setChats(data);
    } catch {
      // Se conserva la lista anterior si falla la recarga.
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  useEffect(() => {
    if (!socket) return undefined;

    const refresh = () => load(true);
    socket.on('chat:updated', refresh);

    return () => socket.off('chat:updated', refresh);
  }, [socket, load]);

  // El backend ya filtra, pero se refuerza para no mostrar chats vacíos.
  const activeChats = chats.filter((chat) => chat.lastMessage?.createdAt);
  const unreadTotal = activeChats.reduce(
    (total, chat) => total + (chat.unreadCount || 0),
    0
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Chats</Text>
          <Text style={styles.subtitle}>Tus conversaciones activas</Text>
        </View>
        {unreadTotal > 0 && (
          <View style={styles.unreadTotal}>
            <Text style={styles.unreadTotalText}>
              {unreadTotal > 99 ? '99+' : unreadTotal}
            </Text>
          </View>
        )}
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: spacing.xl }} color={colors.primary} />
      ) : (
        <FlatList
          data={activeChats}
          keyExtractor={(chat) => chat._id}
          contentContainerStyle={[
            styles.list,
            !activeChats.length && styles.listEmpty
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                load(true);
              }}
              tintColor={colors.primary}
            />
          }
          renderItem={({ item }) => {
            const other = item.participants.find(
              (participant) => String(participant._id) !== String(user?._id)
            );

            return (
              <MatchItem
                other={other}
                chat={item}
                unreadCount={item.unreadCount}
                currentUserId={user?._id}
                onPress={() => nav.navigate('Chat', { chatId: item._id, other })}
              />
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIcon}>
                <Ionicons name="chatbubbles-outline" size={34} color={colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>Aún no hay conversaciones</Text>
              <Text style={styles.emptyText}>
                Tus matches están en Amigos. Entra y envía el primer mensaje para iniciar un chat.
              </Text>
              <TouchableOpacity
                style={styles.emptyBtn}
                onPress={() => nav.navigate('Amigos')}
              >
                <Text style={styles.emptyBtnText}>Ir a Amigos</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    paddingBottom: spacing.sm
  },
  title: { fontSize: 24, fontWeight: '800', color: colors.textPrimary },
  subtitle: { color: colors.textSecondary, fontSize: 13, marginTop: 2 },
  unreadTotal: {
    minWidth: 32,
    height: 32,
    paddingHorizontal: 8,
    borderRadius: 16,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center'
  },
  unreadTotalText: { color: colors.white, fontWeight: '800' },
  list: { padding: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.xl },
  listEmpty: { flexGrow: 1 },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FFE5ED',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md
  },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: colors.textPrimary },
  emptyText: {
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 20
  },
  emptyBtn: {
    marginTop: spacing.lg,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: 12,
    borderRadius: radius.pill
  },
  emptyBtnText: { color: colors.white, fontWeight: '700' }
});
