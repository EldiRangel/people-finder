import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import MessageBubble from '../../components/MessageBubble';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { pickImage } from '../../utils/imagePicker';
import api from '../../services/api';
import { colors, radius, spacing } from '../../theme/colors';

export default function ChatScreen({ route, navigation }) {
  const { chatId, other } = route.params;
  const { user } = useAuth();
  const { socket } = useSocket();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const [sendingImage, setSendingImage] = useState(false);
  const listRef = useRef(null);
  const typingTimer = useRef(null);
  const typingSent = useRef(false);

  const addMessage = (message) => {
    setMessages((current) => {
      if (current.some((item) => String(item._id) === String(message._id))) return current;
      return [...current, message];
    });
  };

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/api/chats/${chatId}/messages`);
        setMessages(data);
        api.post(`/api/chats/${chatId}/read`).catch(() => {});
      } catch {
        Alert.alert('Error', 'No se pudo cargar la conversación');
      }
    })();
  }, [chatId]);

  useEffect(() => {
    if (!socket) return undefined;

    socket.emit('chat:join', { chatId });

    const onNewMessage = (message) => {
      if (String(message.chatId) !== String(chatId)) return;

      addMessage(message);

      if (String(message.senderId) !== String(user?._id)) {
        socket.emit('message:read', { chatId });
      }
    };

    const onTyping = ({ chatId: id, userId, typing: isTyping }) => {
      if (String(id) !== String(chatId) || String(userId) === String(user?._id)) return;

      clearTimeout(typingTimer.current);
      setTyping(isTyping);

      if (isTyping) {
        typingTimer.current = setTimeout(() => setTyping(false), 3000);
      }
    };

    socket.on('message:new', onNewMessage);
    socket.on('typing', onTyping);

    return () => {
      clearTimeout(typingTimer.current);
      socket.emit('chat:leave', { chatId });
      socket.emit('typing:stop', { chatId });
      socket.off('message:new', onNewMessage);
      socket.off('typing', onTyping);
    };
  }, [socket, chatId, user?._id]);

  const send = () => {
    const content = text.trim();
    if (!content) return;

    if (!socket?.connected) {
      return Alert.alert('Sin conexión', 'Espera a que se restablezca la conexión.');
    }

    setText('');
    socket.emit('message:send', { chatId, content }, (response) => {
      if (response?.error) {
        setText(content);
        Alert.alert('No se pudo enviar', response.error);
      } else if (response?.message) {
        addMessage(response.message);
      }
    });
    socket.emit('typing:stop', { chatId });
    typingSent.current = false;
  };

  const onChangeText = (value) => {
    setText(value);
    if (!socket) return;

    const writing = !!value.trim();

    // Solo se avisa al empezar; repetirlo en cada tecla satura el servidor.
    if (writing && !typingSent.current) {
      socket.emit('typing:start', { chatId });
      typingSent.current = true;
    }

    if (!writing && typingSent.current) {
      socket.emit('typing:stop', { chatId });
      typingSent.current = false;
    }

    clearTimeout(typingTimer.current);
    if (writing) {
      typingTimer.current = setTimeout(() => {
        socket.emit('typing:stop', { chatId });
        typingSent.current = false;
      }, 2000);
    }
  };

  const sendImage = async () => {
    const image = await pickImage();
    if (!image) return;

    const data = new FormData();
    data.append('image', {
      uri: image.uri,
      name: image.fileName || 'imagen.jpg',
      type: image.mimeType || 'image/jpeg'
    });

    try {
      setSendingImage(true);
      const response = await api.post(`/api/chats/${chatId}/messages`, data);
      addMessage(response.data);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'No se pudo enviar la imagen');
    } finally {
      setSendingImage(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={26} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerName}>{other?.name || 'Chat'}</Text>
        </View>

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(message) => message._id}
          renderItem={({ item }) => (
            <MessageBubble
              message={item}
              mine={String(item.senderId) === String(user?._id)}
            />
          )}
          contentContainerStyle={{ paddingVertical: spacing.md }}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          ListEmptyComponent={
            <Text style={styles.empty}>Todavía no hay mensajes. Rompe el hielo 👋</Text>
          }
        />

        {typing && <Text style={styles.typing}>{other?.name || 'La otra persona'} está escribiendo…</Text>}

        <View style={styles.inputRow}>
          <TouchableOpacity onPress={sendImage} disabled={sendingImage}>
            {sendingImage ? (
              <ActivityIndicator color={colors.primary} />
            ) : (
              <Ionicons name="image" size={26} color={colors.primary} />
            )}
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            value={text}
            onChangeText={onChangeText}
            placeholder="Mensaje…"
            placeholderTextColor={colors.textSecondary}
            multiline
            maxLength={2000}
          />

          <TouchableOpacity onPress={send}>
            <Ionicons name="send" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomColor: colors.border,
    borderBottomWidth: 1
  },
  headerName: { fontSize: 17, fontWeight: '700', color: colors.textPrimary },
  empty: { textAlign: 'center', color: colors.textSecondary, marginTop: spacing.xl },
  typing: {
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    color: colors.textSecondary,
    fontSize: 12,
    fontStyle: 'italic'
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    backgroundColor: colors.surface
  },
  input: {
    flex: 1,
    maxHeight: 100,
    backgroundColor: colors.background,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.textPrimary
  }
});
