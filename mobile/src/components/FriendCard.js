import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing } from '../theme/colors';

export default function FriendCard({ other, chat, unreadCount = 0, onPress }) {
  const photo = other?.photos?.[0]?.url;
  const isNew = !chat?.lastMessage?.createdAt;
  const interests = (other?.interests || []).slice(0, 2);
  const subtitle = interests.length
    ? interests.map((interest) => `#${interest}`).join('  ')
    : other?.bio || 'Dile hola 👋';

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityLabel={`Abrir chat con ${other?.name || 'usuario'}`}
    >
      <View style={styles.photoWrap}>
        {photo ? (
          <Image source={{ uri: photo }} style={styles.photo} />
        ) : (
          <View style={styles.photoFallback}>
            <Text style={styles.photoLetter}>{other?.name?.[0]?.toUpperCase() || '?'}</Text>
          </View>
        )}

        {isNew && (
          <View style={styles.newBadge}>
            <Text style={styles.newText}>NUEVO</Text>
          </View>
        )}

        {unreadCount > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>{unreadCount > 9 ? '9+' : unreadCount}</Text>
          </View>
        )}

        {other?.isOnline && <View style={styles.online} />}
      </View>

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {other?.name || 'Usuario'}
          {other?.age ? `, ${other.age}` : ''}
        </Text>
        <Text style={styles.sub} numberOfLines={1}>{subtitle}</Text>

        <View style={styles.cta}>
          <Ionicons name="chatbubble-ellipses-outline" size={14} color={colors.primary} />
          <Text style={styles.ctaText}>Chatear</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border
  },
  photoWrap: {
    width: '100%',
    aspectRatio: 0.92,
    backgroundColor: '#FFE5ED'
  },
  photo: { width: '100%', height: '100%' },
  photoFallback: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  photoLetter: { fontSize: 44, fontWeight: '800', color: colors.primary },
  newBadge: {
    position: 'absolute',
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill
  },
  newText: { color: colors.white, fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  unreadBadge: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    minWidth: 22,
    height: 22,
    paddingHorizontal: 6,
    borderRadius: 11,
    backgroundColor: colors.secondary,
    justifyContent: 'center',
    alignItems: 'center'
  },
  unreadText: { color: colors.white, fontSize: 10, fontWeight: '800' },
  online: {
    position: 'absolute',
    right: spacing.sm,
    bottom: spacing.sm,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.success,
    borderWidth: 2,
    borderColor: colors.surface
  },
  info: { padding: spacing.sm },
  name: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  sub: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6
  },
  ctaText: { color: colors.primary, fontSize: 12, fontWeight: '700' }
});
