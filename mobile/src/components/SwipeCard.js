import React from 'react';
import { View, Text, Image, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius, spacing, shadow } from '../theme/colors';

const { width } = Dimensions.get('window');

// Ley de proximidad: foto + nombre + edad + bio + intereses = una unidad.
// Divulgación progresiva: solo 3 intereses visibles, bio truncada.
export default function SwipeCard({ user }) {
  const photo = user.photos?.[0]?.url;
  const interests = (user.interests || []).slice(0, 3);

  return (
    <View style={styles.card}>
      {photo ? (
        <Image source={{ uri: photo }} style={styles.photo} resizeMode="cover" />
      ) : (
        <View style={[styles.photo, styles.noPhoto]}>
          <Ionicons name="person" size={72} color={colors.primary} />
        </View>
      )}

      {user.isOnline && (
        <View style={styles.onlinePill}>
          <View style={styles.onlineDot} />
          <Text style={styles.onlineText}>En línea</Text>
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {user.name}
          {user.age ? `, ${user.age}` : ''}
        </Text>

        {!!user.location && (
          <View style={styles.locationRow}>
            <Ionicons name="location-outline" size={14} color="rgba(255,255,255,0.75)" />
            <Text style={styles.location} numberOfLines={1}>
              {user.location}
            </Text>
          </View>
        )}

        {!!user.bio && (
          <Text style={styles.bio} numberOfLines={2}>
            {user.bio}
          </Text>
        )}

        {interests.length > 0 && (
          <View style={styles.tags}>
            {interests.map((tag, index) => (
              <Text key={`${tag}-${index}`} style={styles.tag}>
                #{tag}
              </Text>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: width - 32,
    height: '92%',
    borderRadius: 28,
    backgroundColor: colors.surface,
    overflow: 'hidden',
    ...shadow.card
  },
  photo: { width: '100%', height: '100%' },
  noPhoto: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFE5ED'
  },
  onlinePill: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.94)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill
  },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.success },
  onlineText: { fontSize: 11, fontWeight: '700', color: colors.textPrimary },
  info: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    padding: spacing.md,
    borderRadius: 22,
    backgroundColor: 'rgba(20,20,32,0.82)'
  },
  name: { color: colors.white, fontSize: 25, fontWeight: '800' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  location: { color: 'rgba(255,255,255,0.75)', fontSize: 12, flex: 1 },
  bio: {
    color: 'rgba(255,255,255,0.9)',
    marginTop: spacing.sm,
    lineHeight: 19,
    fontSize: 13
  },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.sm },
  tag: {
    color: colors.white,
    backgroundColor: 'rgba(255,75,124,0.85)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
    fontSize: 11,
    fontWeight: '600',
    overflow: 'hidden'
  }
});
