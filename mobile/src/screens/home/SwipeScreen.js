import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Modal,
  Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Swiper from 'react-native-deck-swiper';
import { Ionicons } from '@expo/vector-icons';
import SwipeCard from '../../components/SwipeCard';
import { swipeService } from '../../services/swipe.service';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';
import { colors, spacing, radius, shadow } from '../../theme/colors';

function MatchAvatar({ uri, name }) {
  if (uri) return <Image source={{ uri }} style={styles.matchPhoto} />;

  return (
    <View style={[styles.matchPhoto, styles.matchPhotoFallback]}>
      <Text style={styles.matchPhotoLetter}>{name?.[0]?.toUpperCase() || '?'}</Text>
    </View>
  );
}

export default function SwipeScreen() {
  const swiperRef = useRef(null);
  const nav = useNavigation();
  // Evita que una persona reaparezca si el mazo se recarga antes de que
  // el servidor termine de guardar el último swipe.
  const swipedRef = useRef(new Set());
  const { user } = useAuth();
  const { socket } = useSocket();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [matchInfo, setMatchInfo] = useState(null);
  // El swiper guarda su posición interna; al recargar el mazo se remonta.
  const [deckVersion, setDeckVersion] = useState(0);

  const load = useCallback(async () => {
    try {
      const deck = await swipeService.deck({});
      setUsers(deck.filter((item) => !swipedRef.current.has(String(item._id))));
      setDeckVersion((version) => version + 1);
    } catch {
      Alert.alert('Error', 'No se pudo cargar la lista de personas');
    } finally {
      setLoading(false);
    }
  }, []);

  const reload = () => {
    setLoading(true);
    load();
  };

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!socket) return undefined;

    const onMatch = (payload) => {
      // El aviso del swipe propio ya se muestra con la respuesta HTTP.
      if (String(payload.initiatedBy) === String(user?._id)) return;
      setMatchInfo({ other: payload.other, chat: payload.chat });
    };

    socket.on('match:new', onMatch);
    return () => socket.off('match:new', onMatch);
  }, [socket, user?._id]);

  const handleSwipe = async (index, direction) => {
    const target = users[index];
    if (!target) return;

    swipedRef.current.add(String(target._id));

    try {
      const result = await swipeService.swipe(
        target._id,
        direction === 'right' ? 'like' : 'reject'
      );

      if (result.match) {
        setMatchInfo({ other: result.other || target, chat: result.chat });
      }
    } catch {
      Alert.alert('Error', 'No se pudo guardar el swipe');
    }
  };

  const openMatchChat = () => {
    if (!matchInfo) return;
    const { chat, other } = matchInfo;
    setMatchInfo(null);
    if (chat && other) {
      nav.navigate('Chat', { chatId: chat._id, other });
    } else {
      nav.navigate('Amigos');
    }
  };

  const matchModal = matchInfo ? (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={() => setMatchInfo(null)}
      statusBarTranslucent
    >
      <View style={styles.matchOverlay}>
        <View style={styles.matchCard}>
          <View style={styles.matchBadge}>
            <Ionicons name="heart" size={28} color={colors.primary} />
          </View>

          <Text style={styles.matchTitle}>¡Es un match!</Text>
          <Text style={styles.matchSubtitle}>
            Tú y {matchInfo.other?.name || 'esta persona'} se gustaron.
          </Text>

          <View style={styles.matchPhotos}>
            <MatchAvatar uri={user?.photos?.[0]?.url} name={user?.name} />
            <View style={styles.matchHeartBadge}>
              <Ionicons name="heart" size={18} color={colors.white} />
            </View>
            <MatchAvatar
              uri={matchInfo.other?.photos?.[0]?.url}
              name={matchInfo.other?.name}
            />
          </View>

          <TouchableOpacity
            style={styles.matchPrimary}
            onPress={openMatchChat}
            activeOpacity={0.85}
            accessibilityRole="button"
          >
            <Ionicons name="chatbubble-ellipses" size={18} color={colors.white} />
            <Text style={styles.matchPrimaryText}>Enviar mensaje</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.matchSecondary}
            onPress={() => setMatchInfo(null)}
            accessibilityRole="button"
          >
            <Text style={styles.matchSecondaryText}>Seguir descubriendo</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  ) : null;

  if (loading) {
    return (
      <>
        <SafeAreaView style={styles.center}>
          <View style={styles.loadingBadge}>
            <Ionicons name="people" size={30} color={colors.white} />
          </View>
          <ActivityIndicator color={colors.primary} style={styles.loadingSpinner} />
          <Text style={styles.loadingText}>Buscando personas para ti…</Text>
        </SafeAreaView>
        {matchModal}
      </>
    );
  }

  if (!users.length) {
    return (
      <>
        <SafeAreaView style={styles.center}>
          <View style={styles.emptyIcon}>
            <Ionicons name="sparkles" size={36} color={colors.primary} />
          </View>
          <Text style={styles.emptyTitle}>Estás al día</Text>
          <Text style={styles.emptyText}>
            No hay más personas por ahora. Vuelve más tarde o revisa tus amigos.
          </Text>

          <TouchableOpacity
            onPress={reload}
            style={styles.reload}
            activeOpacity={0.85}
            accessibilityRole="button"
          >
            <Ionicons name="refresh" size={18} color={colors.white} />
            <Text style={styles.reloadText}>Buscar de nuevo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => nav.navigate('Amigos')}
            style={styles.friendsLink}
            accessibilityRole="button"
          >
            <Text style={styles.friendsLinkText}>Ver mis amigos</Text>
          </TouchableOpacity>
        </SafeAreaView>
        {matchModal}
      </>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.eyebrow}>PEOPLE FINDER</Text>
          <Text style={styles.title}>Descubrir</Text>
          <Text style={styles.subtitle}>Desliza a la derecha si te gusta</Text>
        </View>

        <View
          style={styles.countPill}
          accessibilityLabel={`${users.length} personas por descubrir`}
        >
          <Ionicons name="flame" size={15} color={colors.primary} />
          <Text style={styles.countText}>{users.length}</Text>
        </View>
      </View>

      <View style={styles.deck}>
        <Swiper
          key={deckVersion}
          ref={swiperRef}
          cards={users}
          renderCard={(item) => (item ? <SwipeCard user={item} /> : null)}
          onSwipedRight={(index) => handleSwipe(index, 'right')}
          onSwipedLeft={(index) => handleSwipe(index, 'left')}
          onSwipedAll={reload}
          cardIndex={0}
          backgroundColor="transparent"
          stackSize={3}
          verticalSwipe={false}
          animateCardOpacity
          overlayLabels={{
            left: {
              title: 'PASAR',
              style: {
                label: {
                  color: colors.white,
                  backgroundColor: colors.danger,
                  paddingHorizontal: 16,
                  paddingVertical: 6,
                  borderRadius: radius.pill,
                  overflow: 'hidden',
                  fontSize: 18,
                  fontWeight: '800',
                  letterSpacing: 0.5
                }
              }
            },
            right: {
              title: 'ME GUSTA',
              style: {
                label: {
                  color: colors.white,
                  backgroundColor: colors.primary,
                  paddingHorizontal: 16,
                  paddingVertical: 6,
                  borderRadius: radius.pill,
                  overflow: 'hidden',
                  fontSize: 18,
                  fontWeight: '800',
                  letterSpacing: 0.5
                }
              }
            }
          }}
        />
      </View>

      <View style={styles.actions}>
        <View style={styles.actionItem}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.rejectBtn]}
            onPress={() => swiperRef.current?.swipeLeft()}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Pasar"
          >
            <Ionicons name="close" size={34} color={colors.danger} />
          </TouchableOpacity>
          <Text style={styles.actionLabel}>Pasar</Text>
        </View>

        <View style={styles.actionItem}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.likeBtn]}
            onPress={() => swiperRef.current?.swipeRight()}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Me gusta"
          >
            <Ionicons name="heart" size={34} color={colors.white} />
          </TouchableOpacity>
          <Text style={styles.actionLabel}>Me gusta</Text>
        </View>
      </View>

      {matchModal}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: spacing.xl
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm
  },
  headerText: { flex: 1 },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 1,
    marginBottom: 2
  },
  title: { fontSize: 26, fontWeight: '800', color: colors.textPrimary },
  subtitle: { fontSize: 13, color: colors.textSecondary, marginTop: 2 },
  countPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minWidth: 44,
    height: 34,
    paddingHorizontal: 10,
    borderRadius: 17,
    backgroundColor: '#FFE5ED'
  },
  countText: { color: colors.primary, fontWeight: '800', fontSize: 13 },
  deck: { flex: 1, marginTop: spacing.xs, marginBottom: spacing.xs },
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 48,
    paddingVertical: spacing.md
  },
  actionItem: { alignItems: 'center' },
  actionBtn: {
    width: 68,
    height: 68,
    borderRadius: 34,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadow.card
  },
  rejectBtn: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#FFE0E5'
  },
  likeBtn: { backgroundColor: colors.primary },
  actionLabel: {
    marginTop: 6,
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary
  },
  loadingBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadow.card
  },
  loadingSpinner: { marginTop: spacing.lg },
  loadingText: {
    marginTop: spacing.md,
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center'
  },
  emptyIcon: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#FFE5ED',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg
  },
  emptyTitle: { fontSize: 22, fontWeight: '800', color: colors.textPrimary },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: spacing.sm,
    maxWidth: 280
  },
  reload: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.xl,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: 14,
    borderRadius: radius.pill
  },
  reloadText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  friendsLink: { marginTop: spacing.md, paddingVertical: 8 },
  friendsLinkText: { color: colors.primary, fontWeight: '700', fontSize: 14 },
  matchOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17,17,27,0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg
  },
  matchCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: colors.surface,
    borderRadius: 28,
    padding: spacing.xl,
    alignItems: 'center',
    ...shadow.card
  },
  matchBadge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFE5ED',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md
  },
  matchTitle: { fontSize: 26, fontWeight: '800', color: colors.textPrimary },
  matchSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20
  },
  matchPhotos: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.lg
  },
  matchPhoto: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 3,
    borderColor: colors.surface,
    backgroundColor: '#FFE5ED'
  },
  matchPhotoFallback: { justifyContent: 'center', alignItems: 'center' },
  matchPhotoLetter: { fontSize: 30, fontWeight: '800', color: colors.primary },
  matchHeartBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: -10,
    borderWidth: 3,
    borderColor: colors.surface,
    zIndex: 2
  },
  matchPrimary: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: radius.pill
  },
  matchPrimaryText: { color: colors.white, fontWeight: '700', fontSize: 15 },
  matchSecondary: { marginTop: spacing.md, paddingVertical: 8 },
  matchSecondaryText: { color: colors.textSecondary, fontWeight: '600', fontSize: 14 }
});
