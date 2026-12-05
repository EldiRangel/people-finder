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
import FriendCard from '../../components/FriendCard';
import { swipeService } from '../../services/swipe.service';
import { useSocket } from '../../context/SocketContext';
import { colors, radius, spacing, shadow } from '../../theme/colors';

export default function MatchesScreen() {
  const nav = useNavigation();
  const { socket } = useSocket();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      setItems(await swipeService.matches());
    } catch {
      // La lista anterior sigue visible si falla la recarga.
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
    socket.on('match:new', refresh);
    socket.on('chat:updated', refresh);
    return () => {
      socket.off('match:new', refresh);
      socket.off('chat:updated', refresh);
    };
  }, [socket, load]);

  const openChat = (item) => {
    if (!item.chat) return;
    nav.navigate('Chat', { chatId: item.chat._id, other: item.other });
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Amigos</Text>
          <Text style={styles.subtitle}>Tus matches. Toca a alguien para chatear.</Text>
        </View>
        {items.length > 0 && (
          <View style={styles.count}>
            <Text style={styles.countText}>{items.length}</Text>
          </View>
        )}
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: spacing.xl }} color={colors.primary} />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.match._id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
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
          renderItem={({ item }) => (
            <View style={styles.cardWrap}>
              <FriendCard
                other={item.other}
                chat={item.chat}
                unreadCount={item.unreadCount}
                onPress={() => openChat(item)}
              />
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <View style={styles.emptyIcon}>
                <Ionicons name="people-outline" size={34} color={colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>Aún no tienes amigos</Text>
              <Text style={styles.emptyText}>
                Desliza a la derecha en Descubrir. Cuando el like sea mutuo, la persona aparecerá aquí.
              </Text>
              <TouchableOpacity
                style={styles.emptyBtn}
                onPress={() => nav.navigate('Descubrir')}
              >
                <Text style={styles.emptyBtnText}>Descubrir personas</Text>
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
  count: {
    minWidth: 32,
    height: 32,
    paddingHorizontal: 8,
    borderRadius: 16,
    backgroundColor: '#FFE5ED',
    justifyContent: 'center',
    alignItems: 'center'
  },
  countText: { color: colors.primary, fontWeight: '800' },
  list: { padding: spacing.md, paddingTop: spacing.sm, paddingBottom: spacing.xl, flexGrow: 1 },
  row: { justifyContent: 'space-between' },
  cardWrap: {
    width: '48%',
    marginBottom: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    ...shadow.card
  },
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
