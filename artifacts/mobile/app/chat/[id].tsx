import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import * as Haptics from 'expo-haptics';
import { useColors } from '@/hooks/useColors';
import { useWellness, ChatMessage } from '@/context/WellnessContext';
import { useAuth } from '@/context/AuthContext';
import { hasNativeFirebase } from '@/lib/firebaseNative';
import { postChatMessage, subscribeChatMessages } from '@/lib/chatSync';

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const colors = useColors();
  const time = new Date(msg.timestamp).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (msg.isCurrentUser) {
    return (
      <View style={styles.myBubbleWrap}>
        <View style={[styles.bubble, styles.myBubble, { backgroundColor: colors.primary }]}>
          <Text style={[styles.bubbleText, { color: colors.primaryForeground, fontFamily: 'Inter_400Regular' }]}>
            {msg.content}
          </Text>
        </View>
        <Text style={[styles.bubbleTime, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular', textAlign: 'right' }]}>
          {time}
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.theirBubbleWrap}>
      <View style={[styles.senderAvatar, { backgroundColor: colors.secondary }]}>
        <Text style={[styles.senderInitials, { color: colors.foreground, fontFamily: 'Inter_700Bold' }]}>
          {msg.senderInitials}
        </Text>
      </View>
      <View style={styles.theirContent}>
        <Text style={[styles.senderName, { color: colors.mutedForeground, fontFamily: 'Inter_500Medium' }]}>
          {msg.senderName}
        </Text>
        <View style={[styles.bubble, styles.theirBubble, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.bubbleText, { color: colors.foreground, fontFamily: 'Inter_400Regular' }]}>
            {msg.content}
          </Text>
        </View>
        <Text style={[styles.bubbleTime, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
          {time}
        </Text>
      </View>
    </View>
  );
}

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { chatRooms, chatMessages, sendMessage } = useWellness();
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [liveMessages, setLiveMessages] = useState<ChatMessage[] | null>(null);
  const flatListRef = useRef<FlatList>(null);

  const room = chatRooms.find(r => r.id === id);
  // On native builds, real-time Firestore messages replace the local mock
  // once the first snapshot arrives. On web (no native Firebase), we fall
  // back to the local AsyncStorage-backed messages so the preview still works.
  const messages = liveMessages ?? chatMessages.filter(m => m.roomId === id);
  const topPt = insets.top + (Platform.OS === 'web' ? 67 : 0);

  useEffect(() => {
    if (!hasNativeFirebase || !user) return;
    const unsubscribe = subscribeChatMessages(id, user.id, setLiveMessages);
    return unsubscribe;
  }, [id, user]);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || !user) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (hasNativeFirebase) {
      postChatMessage(id, {
        senderId: user.id,
        senderName: user.name,
        senderInitials: user.initials,
        content: trimmed,
      }).catch(err => {
        console.warn('[chat] failed to send, falling back to local', err);
        sendMessage(id, trimmed, user.name, user.initials);
      });
    } else {
      // Expo Go / web fallback so the mockup still demonstrates the feature.
      sendMessage(id, trimmed, user.name, user.initials);
    }
    setText('');
  };

  if (!room) {
    return (
      <View style={[styles.root, { backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={{ color: colors.foreground, fontFamily: 'Inter_400Regular' }}>Chat not found</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.background }]}
      behavior="padding"
      keyboardVerticalOffset={0}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPt + 8, backgroundColor: colors.card, borderBottomColor: colors.border }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={colors.foreground} />
        </Pressable>
        <View style={styles.headerCenter}>
          <View style={[styles.roomAvatar, { backgroundColor: colors.primary + '22' }]}>
            <Ionicons
              name={room.type === 'team' ? 'people-outline' : 'trophy-outline'}
              size={18}
              color={colors.primary}
            />
          </View>
          <View>
            <Text style={[styles.roomName, { color: colors.foreground, fontFamily: 'Inter_600SemiBold' }]}>
              {room.name}
            </Text>
            <Text style={[styles.roomType, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              {room.type === 'team' ? 'Team chat' : 'Challenge chat'}
            </Text>
          </View>
        </View>
        <View style={{ width: 36 }} />
      </View>

      {/* Privacy banner */}
      <View style={[styles.privacyBanner, { backgroundColor: colors.primary + '11' }]}>
        <Ionicons name="shield-checkmark-outline" size={12} color={colors.primary} />
        <Text style={[styles.privacyText, { color: colors.primary, fontFamily: 'Inter_400Regular' }]}>
          No wellness or step data is shared in chat
        </Text>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <MessageBubble msg={item} />}
        contentContainerStyle={[styles.messageList, { paddingBottom: 12 }]}
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="chatbubbles-outline" size={40} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground, fontFamily: 'Inter_400Regular' }]}>
              No messages yet. Say something!
            </Text>
          </View>
        }
      />

      {/* Input bar */}
      <View
        style={[
          styles.inputBar,
          {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
            paddingBottom: insets.bottom + (Platform.OS === 'web' ? 34 : 8),
          },
        ]}
      >
        <View style={[styles.inputWrap, { backgroundColor: colors.input, borderColor: colors.border }]}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Message..."
            placeholderTextColor={colors.mutedForeground}
            style={[styles.input, { color: colors.foreground, fontFamily: 'Inter_400Regular' }]}
            multiline
            maxLength={500}
            onSubmitEditing={handleSend}
          />
        </View>
        <Pressable
          onPress={handleSend}
          disabled={!text.trim()}
          style={({ pressed }) => [
            styles.sendBtn,
            {
              backgroundColor: text.trim() ? colors.primary : colors.muted,
              opacity: pressed ? 0.8 : 1,
            },
          ]}
        >
          <Ionicons
            name="send"
            size={18}
            color={text.trim() ? colors.primaryForeground : colors.mutedForeground}
          />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    gap: 8,
  },
  backBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  roomAvatar: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  roomName: { fontSize: 15 },
  roomType: { fontSize: 12, marginTop: 1 },
  privacyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  privacyText: { fontSize: 11 },
  messageList: { paddingHorizontal: 14, paddingTop: 10, gap: 12 },
  myBubbleWrap: { alignItems: 'flex-end', gap: 3 },
  theirBubbleWrap: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  senderAvatar: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  senderInitials: { fontSize: 11 },
  theirContent: { flex: 1, gap: 3 },
  senderName: { fontSize: 11, marginLeft: 4 },
  bubble: { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10, maxWidth: '85%' },
  myBubble: {},
  theirBubble: { borderWidth: 1 },
  bubbleText: { fontSize: 14, lineHeight: 20 },
  bubbleTime: { fontSize: 10, marginHorizontal: 4 },
  empty: { alignItems: 'center', gap: 10, paddingTop: 60 },
  emptyText: { fontSize: 14 },
  inputBar: { flexDirection: 'row', alignItems: 'flex-end', gap: 10, paddingHorizontal: 12, paddingTop: 10, borderTopWidth: 1 },
  inputWrap: { flex: 1, borderRadius: 22, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10, maxHeight: 120 },
  input: { fontSize: 14, lineHeight: 20 },
  sendBtn: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
});
