// app/dashboard.tsx

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from '../context/AuthProvider';
import { OfflineService } from "../lib/offline"; // <-- خدمة الأوفلاين التي سننشئها
import { supabase } from "../lib/supabase";

type Subject = {
  id: string;
  name: string;
};

export default function DashboardScreen() {
  const { user, profile } = useAuth(); // profile يحتوي على isAdmin
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // التأكد من تسجيل الدخول
  useEffect(() => {
    if (!user && !loading) {
      router.replace("/auth/login");
    }
  }, [user, loading]);

  const fetchSubjects = async () => {
    const isOnline = await OfflineService.isConnected();

    if (isOnline) {
      // 1. أونلاين: جلب من السيرفر + حفظ محلي
      const { data, error } = await supabase
        .from("subjects")
        .select("*")
        .order("name");

      if (data) {
        setSubjects(data);
        await OfflineService.saveData(OfflineService.KEYS.SUBJECTS, data);
      }
      if (error) console.error(error);
    } else {
      // 2. أوفلاين: قراءة من الذاكرة
      const localData = await OfflineService.getData(
        OfflineService.KEYS.SUBJECTS
      );
      if (localData) setSubjects(localData);
      else Alert.alert("لا يوجد اتصال", "لم يتم العثور على بيانات محفوظة.");
    }
    setLoading(false);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchSubjects();
    setRefreshing(false);
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  // دالة الحذف (للمدير فقط)
  const handleDeleteSubject = (id: string) => {
    Alert.alert(
      "تأكيد الحذف",
      "هل أنت متأكد؟ سيتم حذف المادة وكل الوحدات والدروس بداخلها!",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "حذف",
          style: "destructive",
          onPress: async () => {
            const { error } = await supabase
              .from("subjects")
              .delete()
              .eq("id", id);
            if (!error) {
              setSubjects((prev) => prev.filter((s) => s.id !== id));
              // تحديث الكاش المحلي أيضاً
              const newData = subjects.filter((s) => s.id !== id);
              await OfflineService.saveData(
                OfflineService.KEYS.SUBJECTS,
                newData
              );
            } else {
              Alert.alert("خطأ", error.message);
            }
          },
        },
      ]
    );
  };

  // تصميم البطاقة الواحدة
  const renderItem = ({ item }: { item: Subject }) => (
    <View style={styles.cardContainer}>
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.7}
        onPress={() =>
          router.push({ pathname: "/subjects/[id]", params: { id: item.id } })
        } // سننشئ هذه الصفحة لاحقاً
      >
        <View style={styles.cardContent}>
          <View style={styles.iconBox}>
            <Text style={{ fontSize: 24 }}>📚</Text>
          </View>
          <Text style={styles.cardTitle}>{item.name}</Text>
        </View>

        <View style={styles.arrowBox}>
          <Ionicons name="arrow-back" size={18} color="#9ca3af" />
        </View>
      </TouchableOpacity>

      {/* زر الحذف للمدير */}
      {profile?.is_admin && (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteSubject(item.id)}
        >
          <Ionicons name="close" size={16} color="#fff" />
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4f46e5" />
        <Text style={styles.loadingText}>جاري تحميل المنصة...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.titleGradient}>لوحة القيادة</Text>
          <Text style={styles.subtitle}>مرحباً، مستكشف العلم!</Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.leaderboardBtn]}
            onPress={() => router.push("/leaderboard")}
          >
            <Text>🏆</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.profileBtn]}
            onPress={() => router.push("/profile")}
          >
            <Text>👤</Text>
          </TouchableOpacity>
          {/* زر الأدمن */}
          {profile?.is_admin && (
            <TouchableOpacity
              style={[
                styles.actionButton,
                {
                  borderColor: "#ef4444",
                  backgroundColor: "rgba(239, 68, 68, 0.2)",
                },
              ]}
              onPress={() => router.push("/admin")}
            >
              <Text>🛠️</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Title */}
      <View style={styles.sectionHeader}>
        <View style={styles.sectionBar} />
        <Text style={styles.sectionTitle}>المواد الدراسية</Text>
      </View>

      {/* Grid List */}
      <FlatList
        data={subjects}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#fff"
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>لا توجد مواد مضافة بعد.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111827", // Gray 900
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#111827",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#fff",
    marginTop: 10,
  },

  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 30,
    marginTop: 10,
  },
  titleGradient: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#818cf8", // Indigo 400 (تقريب للـ Gradient)
  },
  subtitle: {
    color: "#9ca3af", // Gray 400
    marginTop: 4,
    fontSize: 14,
  },
  headerActions: {
    flexDirection: "row",
    gap: 10,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
  },
  leaderboardBtn: {
    backgroundColor: "rgba(202, 138, 4, 0.2)", // Yellow 600/20
    borderColor: "rgba(202, 138, 4, 0.5)",
  },
  profileBtn: {
    backgroundColor: "rgba(79, 70, 229, 0.2)", // Indigo 600/20
    borderColor: "rgba(79, 70, 229, 0.5)",
  },

  // Section Title
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  sectionBar: {
    width: 4,
    height: 24,
    backgroundColor: "#4f46e5", // Indigo 500
    borderRadius: 2,
    marginRight: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },

  // List & Cards
  list: {
    paddingBottom: 20,
  },
  cardContainer: {
    position: "relative", // من أجل زر الحذف المطلق
    marginBottom: 16,
  },
  card: {
    backgroundColor: "#1f2937", // Gray 800
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#374151", // Gray 700
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "rgba(79, 70, 229, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#e5e7eb", // Gray 200
  },
  arrowBox: {
    // تدوير السهم ليتناسب مع الاتجاه العربي
    // transform: [{ rotate: '180deg' }] // الأيقونة نفسها تشير لليسار، لذا لا داعي للتدوير في RTL إذا كانت back
  },

  // Delete Button
  deleteButton: {
    position: "absolute",
    top: -8,
    left: -8,
    backgroundColor: "#dc2626", // Red 600
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#111827",
    zIndex: 10,
  },

  // Empty State
  emptyContainer: {
    padding: 40,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#374151",
    borderStyle: "dashed",
    borderRadius: 16,
    backgroundColor: "#1f2937",
  },
  emptyText: {
    color: "#9ca3af",
  },
});
