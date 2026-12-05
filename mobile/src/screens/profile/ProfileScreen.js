import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import Input from '../../components/Input';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/user.service';
import { pickImage } from '../../utils/imagePicker';
import { colors, radius, spacing, shadow } from '../../theme/colors';

const MONTHS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
];

const GENDERS = [
  { value: 'male', label: 'Hombre' },
  { value: 'female', label: 'Mujer' },
  { value: 'other', label: 'Otro' }
];

const genderLabel = (value) => GENDERS.find((item) => item.value === value)?.label || 'Sin definir';

const memberSince = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
};

function Stat({ icon, value, label }) {
  return (
    <View style={styles.stat}>
      <Ionicons name={icon} size={18} color={colors.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={17} color={colors.textSecondary} />
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { user, logout, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState({ matches: 0, chats: 0, unreadMessages: 0 });
  const [form, setForm] = useState({
    name: '',
    age: '',
    bio: '',
    interests: '',
    location: '',
    gender: 'other',
    photo: null
  });

  const loadStats = useCallback(async () => {
    try {
      setStats(await userService.stats());
    } catch {
      // Las estadísticas son informativas; si fallan no bloquean el perfil.
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [loadStats])
  );

  if (!user) return null;

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  // Mientras se edita se muestra la foto elegida; fuera de edición, la guardada.
  const photo = (editing && form.photo?.uri) || user.photos?.[0]?.url;

  const startEditing = () => {
    setForm({
      name: user.name || '',
      age: user.age ? String(user.age) : '',
      bio: user.bio || '',
      interests: (user.interests || []).join(', '),
      location: user.location || '',
      gender: user.gender || 'other',
      photo: null
    });
    setEditing(true);
  };

  const choosePhoto = async () => {
    const image = await pickImage();
    if (image) set('photo', image);
  };

  const save = async () => {
    const name = form.name.trim();
    const age = Number(form.age);

    if (name.length < 2) return Alert.alert('Nombre inválido', 'Escribe tu nombre');
    if (name.length > 16) {
      return Alert.alert('Nombre inválido', 'Usa máximo 16 caracteres');
    }
    if (!Number.isInteger(age) || age < 18 || age > 120) {
      return Alert.alert('Edad inválida', 'Debes tener entre 18 y 120 años');
    }

    try {
      setSaving(true);
      const data = new FormData();
      data.append('name', name);
      data.append('age', String(age));
      data.append('bio', form.bio.trim());
      data.append('interests', form.interests);
      data.append('location', form.location.trim());
      data.append('gender', form.gender);

      if (form.photo) {
        data.append('photo', {
          uri: form.photo.uri,
          name: form.photo.fileName || 'perfil.jpg',
          type: form.photo.mimeType || 'image/jpeg'
        });
      }

      await userService.update(data);
      await refreshUser();
      setEditing(false);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'No se pudo guardar el perfil');
    } finally {
      setSaving(false);
    }
  };

  const removePhoto = () => {
    Alert.alert('Quitar foto', '¿Quieres eliminar tu foto de perfil?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Quitar',
        style: 'destructive',
        onPress: async () => {
          try {
            await userService.removePhoto();
            await refreshUser();
            setForm((current) => ({ ...current, photo: null }));
          } catch {
            Alert.alert('Error', 'No se pudo quitar la foto');
          }
        }
      }
    ]);
  };

  const confirmDeleteAccount = () => {
    Alert.alert(
      'Eliminar cuenta',
      'Se borrarán tu perfil, tus matches y tus mensajes. Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await userService.deleteAccount();
            } catch {
              // La cuenta pudo eliminarse aunque la respuesta se pierda.
            }
            await logout();
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.cover}>
            <View style={[styles.coverCircle, styles.coverCircleOne]} />
            <View style={[styles.coverCircle, styles.coverCircleTwo]} />
            <Text style={styles.coverTitle}>Mi perfil</Text>
          </View>

          <View style={styles.avatarSection}>
            <View style={styles.avatarWrap}>
              {photo ? (
                <Image source={{ uri: photo }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.avatarFallback]}>
                  <Text style={styles.avatarLetter}>
                    {user.name?.[0]?.toUpperCase() || '?'}
                  </Text>
                </View>
              )}

              <TouchableOpacity
                style={styles.cameraBtn}
                onPress={editing ? choosePhoto : startEditing}
                accessibilityLabel={editing ? 'Cambiar foto' : 'Editar perfil'}
              >
                <Ionicons
                  name={editing ? 'camera' : 'pencil'}
                  size={16}
                  color={colors.white}
                />
              </TouchableOpacity>
            </View>

            <Text style={styles.name}>
              {user.name}
              {user.age ? `, ${user.age}` : ''}
            </Text>
            <Text style={styles.email}>{user.email}</Text>

            <View style={styles.metaRow}>
              {!!user.location && (
                <View style={styles.metaItem}>
                  <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
                  <Text style={styles.metaText}>{user.location}</Text>
                </View>
              )}
              <View style={styles.metaItem}>
                <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
                <Text style={styles.metaText}>Desde {memberSince(user.createdAt)}</Text>
              </View>
            </View>
          </View>

          {editing ? (
            <View style={styles.editCard}>
              <Text style={styles.sectionTitle}>Editar perfil</Text>

              <Input
                label="Nombre"
                value={form.name}
                onChangeText={(value) => set('name', value)}
                maxLength={16}
              />
              <Input
                label="Edad"
                value={form.age}
                onChangeText={(value) => set('age', value)}
                keyboardType="numeric"
              />
              <Input
                label="Ubicación"
                value={form.location}
                onChangeText={(value) => set('location', value)}
                placeholder="Ciudad o barrio"
                maxLength={80}
              />

              <Text style={styles.label}>Género</Text>
              <View style={styles.genderRow}>
                {GENDERS.map((item) => {
                  const active = form.gender === item.value;
                  return (
                    <TouchableOpacity
                      key={item.value}
                      style={[styles.genderChip, active && styles.genderChipActive]}
                      onPress={() => set('gender', item.value)}
                    >
                      <Text style={[styles.genderText, active && styles.genderTextActive]}>
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Input
                label="Bio"
                value={form.bio}
                onChangeText={(value) => set('bio', value)}
                multiline
                maxLength={300}
                placeholder="Cuéntanos de ti"
              />
              <Text style={styles.counter}>{form.bio.length}/300</Text>

              <Input
                label="Intereses"
                value={form.interests}
                onChangeText={(value) => set('interests', value)}
                placeholder="música, viajes, gym"
              />
              <Text style={styles.helper}>Sepáralos con comas. Se muestran como etiquetas.</Text>

              <View style={styles.photoActions}>
                <TouchableOpacity style={styles.photoAction} onPress={choosePhoto}>
                  <Ionicons name="image-outline" size={18} color={colors.primary} />
                  <Text style={styles.photoActionText}>Cambiar foto</Text>
                </TouchableOpacity>

                {!!user.photos?.length && (
                  <TouchableOpacity style={styles.photoAction} onPress={removePhoto}>
                    <Ionicons name="trash-outline" size={18} color={colors.danger} />
                    <Text style={[styles.photoActionText, { color: colors.danger }]}>
                      Quitar foto
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.formActions}>
                <TouchableOpacity
                  style={[styles.btn, styles.btnGhost]}
                  onPress={() => setEditing(false)}
                  disabled={saving}
                >
                  <Text style={styles.btnGhostText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btn, styles.btnPrimary, { flex: 1 }]}
                  onPress={save}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color={colors.white} />
                  ) : (
                    <Text style={styles.btnPrimaryText}>Guardar cambios</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <>
              <View style={styles.statsCard}>
                <Stat icon="people" value={stats.matches} label="Amigos" />
                <View style={styles.statDivider} />
                <Stat icon="chatbubbles" value={stats.chats} label="Chats" />
                <View style={styles.statDivider} />
                <Stat icon="sparkles" value={user.interests?.length || 0} label="Intereses" />
              </View>

              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Ionicons name="person-outline" size={18} color={colors.primary} />
                  <Text style={styles.cardTitle}>Sobre mí</Text>
                </View>
                <Text style={[styles.bio, !user.bio && styles.muted]}>
                  {user.bio || 'Agrega una bio para que los demás sepan más de ti.'}
                </Text>
              </View>

              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Ionicons name="sparkles-outline" size={18} color={colors.primary} />
                  <Text style={styles.cardTitle}>Intereses</Text>
                </View>
                {user.interests?.length ? (
                  <View style={styles.tags}>
                    {user.interests.map((tag, index) => (
                      <Text key={`${tag}-${index}`} style={styles.tag}>#{tag}</Text>
                    ))}
                  </View>
                ) : (
                  <Text style={styles.muted}>Aún no has agregado intereses.</Text>
                )}
              </View>

              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <Ionicons name="settings-outline" size={18} color={colors.primary} />
                  <Text style={styles.cardTitle}>Cuenta</Text>
                </View>
                <InfoRow icon="mail-outline" label="Correo" value={user.email} />
                <InfoRow icon="person-outline" label="Género" value={genderLabel(user.gender)} />
                <InfoRow
                  icon="calendar-outline"
                  label="Miembro desde"
                  value={memberSince(user.createdAt)}
                />
              </View>

              <TouchableOpacity style={styles.editBtn} onPress={startEditing}>
                <Ionicons name="create-outline" size={20} color={colors.white} />
                <Text style={styles.editBtnText}>Editar perfil</Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity style={styles.logout} onPress={logout}>
            <Ionicons name="log-out-outline" size={20} color={colors.danger} />
            <Text style={styles.logoutText}>Cerrar sesión</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={confirmDeleteAccount}>
            <Text style={styles.deleteAccount}>Eliminar cuenta</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { paddingBottom: spacing.xl },
  cover: {
    height: 130,
    backgroundColor: '#FFE5ED',
    justifyContent: 'flex-start',
    padding: spacing.lg,
    overflow: 'hidden',
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg
  },
  coverCircle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(255,75,124,0.12)'
  },
  coverCircleOne: { width: 150, height: 150, top: -50, right: -30 },
  coverCircleTwo: { width: 90, height: 90, bottom: -30, left: 30 },
  coverTitle: { fontSize: 20, fontWeight: '800', color: colors.primary },
  avatarSection: { alignItems: 'center', paddingHorizontal: spacing.lg, marginTop: -52 },
  avatarWrap: {
    width: 116,
    height: 116,
    borderRadius: 58,
    borderWidth: 4,
    borderColor: colors.background,
    backgroundColor: colors.surface,
    ...shadow.card
  },
  avatar: { width: '100%', height: '100%', borderRadius: 58 },
  avatarFallback: { justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFE5ED' },
  avatarLetter: { fontSize: 42, fontWeight: '800', color: colors.primary },
  cameraBtn: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.background
  },
  name: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.textPrimary,
    marginTop: spacing.md,
    textAlign: 'center'
  },
  email: { color: colors.textSecondary, marginTop: 2, fontSize: 13 },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.md,
    marginTop: spacing.sm
  },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { color: colors.textSecondary, fontSize: 12 },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    paddingVertical: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.card
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 20, fontWeight: '800', color: colors.textPrimary, marginTop: 4 },
  statLabel: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: colors.border, marginVertical: 6 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: spacing.sm
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: colors.textPrimary },
  bio: { color: colors.textPrimary, lineHeight: 20 },
  muted: { color: colors.textSecondary },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    color: colors.primary,
    backgroundColor: '#FFE5ED',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    fontWeight: '600',
    fontSize: 12
  },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: 8 },
  infoLabel: { color: colors.textSecondary, fontSize: 13, flex: 1 },
  infoValue: { color: colors.textPrimary, fontWeight: '600', maxWidth: '60%', textAlign: 'right' },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    paddingVertical: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.primary
  },
  editBtnText: { color: colors.white, fontWeight: '700' },
  editCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: spacing.md
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: spacing.xs
  },
  genderRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  genderChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    backgroundColor: colors.background
  },
  genderChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  genderText: { color: colors.textPrimary, fontWeight: '600', fontSize: 13 },
  genderTextActive: { color: colors.white },
  counter: {
    alignSelf: 'flex-end',
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: -spacing.sm,
    marginBottom: spacing.md
  },
  helper: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: -spacing.sm,
    marginBottom: spacing.md
  },
  photoActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.lg,
    marginBottom: spacing.md
  },
  photoAction: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6 },
  photoActionText: { color: colors.primary, fontWeight: '600', fontSize: 13 },
  formActions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
  btn: {
    paddingVertical: 14,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    alignItems: 'center'
  },
  btnPrimary: { backgroundColor: colors.primary },
  btnPrimaryText: { color: colors.white, fontWeight: '700' },
  btnGhost: { borderWidth: 1, borderColor: colors.border },
  btnGhostText: { color: colors.textPrimary, fontWeight: '700' },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginHorizontal: spacing.lg,
    marginTop: spacing.xl,
    paddingVertical: 14,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.danger
  },
  logoutText: { color: colors.danger, fontWeight: '700' },
  deleteAccount: {
    textAlign: 'center',
    color: colors.textSecondary,
    marginTop: spacing.lg,
    fontSize: 12
  }
});
