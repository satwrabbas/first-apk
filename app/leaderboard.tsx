import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Image, ActivityIndicator, TouchableOpacity } from 'react-native';
import { supabase } from '../lib/supabase';
import { router, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

type Profile = {
  id: string;
  username: string;
  full_name: string;
  total_xp: number;
  avatar_url: string | null;
};

export default function LeaderboardScreen() {
  const [leaders, setLeaders] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaders = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('id, username, full_name, total_xp, avatar_url')
        .order('total_xp', { ascending: false })
        .limit(20);

      if (data) setLeaders(data);
      setLoading(false);
    };

    fetchLeaders();
  }, []);

  const renderItem = ({ item, index }: { item: Profile, index: number }) => {
    let rankColor = '#9ca3af'; // Gray
    let rankIcon = <Text style={styles.rankText}>#{index + 1}</Text>;
    let bgStyle = {};

    if (index === 0) {
      rankColor = '#facc15'; // Yellow
      rankIcon = <Text style={styles.rankEmoji}>👑</Text>;
      bgStyle = { backgroundColor: 'rgba(234, 179, 8, 0.1)', borderColor: 'rgba(234, 179, 8, 0.3)' };
    } else if (index === 1) {
      rankColor = '#d1d5db'; // Silver
      rankIcon = <Text style={styles.rankEmoji}>🥈</Text>;
      bgStyle = { backgroundColor: 'rgba(255, 255, 255, 0.05)' };
    } else if (index === 2) {
      rankColor = '#fb923c'; // Bronze
      rankIcon = <Text style={styles.rankEmoji}>🥉</Text>;
      bgStyle = { backgroundColor: 'rgba(249, 115, 22, 0.1)', borderColor: 'rgba(249, 115, 22, 0.3)' };
    }

    return (
      <View style={[styles.card, bgStyle]}>
        {/* الترتيب */}
        <View style={styles.rankContainer}>
          {rankIcon}
        </View>

        {/* الصورة */}
        <View style={styles.avatarContainer}>
          {item.avatar_url ? (
            <Image source={{ uri: item.avatar_url }} style={styles.avatar} />
          ) : (
            <Text style={styles.avatarText}>👤</Text>
          )}
        </View>

        {/* الاسم */}
        <View style={styles.infoContainer}>
          <Text style={styles.name} numberOfLines={1}>
            {item.full_name || item.username || 'مستخدم'}
          </Text>
          <Text style={styles.username}>@{item.username || 'unknown'}</Text>
        </View>

        {/* النقاط */}
        <View style={styles.xpContainer}>
          <Text style={styles.xpValue}>{item.total_xp.toLocaleString()}</Text>
          <Text style={styles.xpLabel}>XP</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header مخصص */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        
        <View style={styles.titleContainer}>
          <Text style={styles.title}>🏆 لوحة الأساطير</Text>
          <Text style={styles.subtitle}>أفضل الطلاب أداءً</Text>
        </View>
        
        <View style={{ width: 40 }} /> {/* للحفاظ على التوازن */}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#eab308" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={leaders}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#030712', // Darker background
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    backgroundColor: '#111827',
    borderBottomWidth: 1,
    borderBottomColor: '#1f2937',
  },
  backBtn: {
    padding: 8,
    backgroundColor: '#1f2937',
    borderRadius: 12,
  },
  titleContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#facc15', // Yellow text
  },
  subtitle: {
    color: '#9ca3af',
    fontSize: 12,
  },
  list: {
    padding: 16,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111827',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#1f2937',
  },
  rankContainer: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    color: '#9ca3af',
    fontWeight: 'bold',
    fontSize: 16,
  },
  rankEmoji: {
    fontSize: 24,
  },
  avatarContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1f2937',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#374151',
    marginHorizontal: 12,
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  avatarText: {
    fontSize: 24,
  },
  infoContainer: {
    flex: 1,
  },
  name: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'left', // للمحاذاة العربية
  },
  username: {
    color: '#6b7280',
    fontSize: 12,
    textAlign: 'left',
  },
  xpContainer: {
    alignItems: 'flex-end',
  },
  xpValue: {
    color: '#818cf8', // Indigo
    fontWeight: 'bold',
    fontSize: 18,
    fontFamily: 'monospace', // لتبدو كالأرقام الرقمية
  },
  xpLabel: {
    color: '#4b5563',
    fontSize: 10,
    fontWeight: 'bold',
  },
});