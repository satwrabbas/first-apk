import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, Stack } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../context/AuthProvider"; // تأكد من المسار
import { supabase } from "../lib/supabase"; // تأكد من المسار

const { width } = Dimensions.get("window");

type Achievement = {
  id: string;
  title: string;
  description: string;
};

export default function ProfileScreen() {
  const { user, globalLevel, globalXp, subjectsProgress } = useAuth();
  const [allAchievements, setAllAchievements] = useState<Achievement[]>([]);
  const [unlockedIds, setUnlockedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchData = async () => {
      setLoading(true);
      const { data: achievementsData } = await supabase
        .from("achievements")
        .select("*");
      const { data: myAchievements } = await supabase
        .from("user_achievements")
        .select("achievement_id")
        .eq("user_id", user.id);

      if (achievementsData) setAllAchievements(achievementsData);
      if (myAchievements)
        setUnlockedIds(myAchievements.map((item) => item.achievement_id));
      setLoading(false);
    };
    fetchData();
  }, [user]);

  const handleLogout = async () => {
    Alert.alert("تسجيل الخروج", "هل أنت متأكد؟", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "خروج",
        style: "destructive",
        onPress: async () => {
          await supabase.auth.signOut();
          router.replace("/auth/login");
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4f46e5" />
        <Text style={styles.loadingText}>جاري تحميل الملف...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
    >
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header Navigation */}
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color="#818cf8" />
          <Text style={styles.backText}>العودة</Text>
        </TouchableOpacity>
      </View>

      {/* --- Profile Card --- */}
      <View style={styles.headerCard}>
        {/* الخط الملون العلوي */}
        <LinearGradient
          colors={["#3b82f6", "#a855f7", "#ec4899"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.topLine}
        />
        <TouchableOpacity onPress={() => router.push("/profile/edit")}>
          <Text style={{ color: "#818cf8" }}>تعديل</Text>
        </TouchableOpacity>
        {/* زر الخروج العائم */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>خروج</Text>
          <Ionicons name="log-out-outline" size={20} color="#ef4444" />
        </TouchableOpacity>

        <View style={styles.profileContent}>
          {/* دائرة المستوى */}
          <View style={styles.levelCircle}>
            <Text style={styles.levelLabel}>LEVEL</Text>
            <Text style={styles.levelNumber}>{globalLevel}</Text>
          </View>

          {/* المعلومات النصية */}
          <View style={styles.profileInfo}>
            <Text style={styles.pageTitle}>الملف الشخصي</Text>
            <Text
              style={styles.emailText}
              numberOfLines={1}
              ellipsizeMode="middle"
            >
              {user?.email}
            </Text>

            <View style={styles.xpBox}>
              <View style={styles.xpRow}>
                <Text style={styles.xpLabel}>الخبرة المكتسبة</Text>
                <Text style={styles.xpValue}>{globalXp} XP</Text>
              </View>
              <View style={styles.xpBarBg}>
                <LinearGradient
                  colors={["#4f46e5", "#9333ea"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={{ width: "50%", height: "100%" }} // نسبة وهمية للجمالية
                />
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* --- Skills Section --- */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionEmoji}>⚡</Text>
          <Text style={styles.sectionTitle}>القدرات العلمية</Text>
        </View>

        {subjectsProgress.length > 0 ? (
          <View style={styles.grid}>
            {subjectsProgress.map((subject) => {
              const nextLvl = Math.pow(subject.level * 5, 2);
              const percent = Math.min(100, (subject.xp / nextLvl) * 100);

              return (
                <View key={subject.id} style={styles.skillCard}>
                  <View style={styles.skillHeader}>
                    <Text style={styles.skillName} numberOfLines={1}>
                      {subject.name}
                    </Text>
                    <View style={styles.skillBadge}>
                      <Text style={styles.skillBadgeText}>
                        LVL {subject.level}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.skillProgress}>
                    <View style={styles.skillStats}>
                      <Text style={styles.skillStatText}>{subject.xp} XP</Text>
                      <Text style={styles.skillStatText}>{nextLvl} XP</Text>
                    </View>
                    <View style={styles.progressBarBg}>
                      <View
                        style={[
                          styles.progressBarFill,
                          { width: `${percent}%`, backgroundColor: "#6366f1" },
                        ]}
                      />
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>لم تبدأ الدراسة بعد.</Text>
          </View>
        )}
      </View>

      {/* --- Achievements Section --- */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionEmoji}>🏆</Text>
          <Text style={styles.sectionTitle}>الأوسمة والإنجازات</Text>
        </View>

        <View style={styles.grid}>
          {allAchievements.map((achievement) => {
            const isUnlocked = unlockedIds.includes(achievement.id);
            return (
              <View
                key={achievement.id}
                style={[
                  styles.achieveCard,
                  isUnlocked ? styles.achieveUnlocked : styles.achieveLocked,
                ]}
              >
                {isUnlocked && <View style={styles.cornerDecoration} />}

                <View style={styles.achieveHeader}>
                  <Text
                    style={[
                      styles.achieveTitle,
                      isUnlocked ? { color: "#eab308" } : { color: "#6b7280" },
                    ]}
                  >
                    {achievement.title}
                  </Text>
                  <Text style={{ fontSize: 20, opacity: isUnlocked ? 1 : 0.3 }}>
                    {isUnlocked ? "🥇" : "🔒"}
                  </Text>
                </View>
                <Text style={styles.achieveDesc}>
                  {achievement.description}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#030712",
  },
  contentContainer: {
    padding: 16,
    paddingTop: 50,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: "#030712",
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: { color: "#fff", marginTop: 10 },

  // NavBar
  navBar: {
    marginBottom: 20,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  backText: {
    color: "#818cf8",
    fontSize: 16,
  },

  // Header Card
  headerCard: {
    backgroundColor: "#111827", // gradient approximation
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#374151",
    overflow: "hidden",
    padding: 20,
    marginBottom: 30,
    position: "relative",
  },
  topLine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  logoutBtn: {
    position: "absolute",
    top: 16,
    left: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    zIndex: 10,
    padding: 5,
  },
  logoutText: {
    color: "#ef4444",
    fontWeight: "bold",
    fontSize: 12,
  },
  profileContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
    marginTop: 20, // space for logout button
  },
  levelCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#1f2937",
    borderWidth: 4,
    borderColor: "#4f46e5",
    justifyContent: "center",
    alignItems: "center",
  },
  levelLabel: {
    color: "#818cf8",
    fontSize: 10,
    fontWeight: "bold",
    letterSpacing: 1,
  },
  levelNumber: {
    color: "#fff",
    fontSize: 36,
    fontWeight: "900",
  },
  profileInfo: {
    flex: 1,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 4,
    textAlign: "left",
  },
  emailText: {
    color: "#a5b4fc",
    fontSize: 12,
    marginBottom: 12,
    textAlign: "left",
  },
  xpBox: {
    backgroundColor: "rgba(17, 24, 39, 0.5)",
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#374151",
  },
  xpRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  xpLabel: { color: "#9ca3af", fontSize: 10 },
  xpValue: { color: "#fff", fontSize: 10, fontFamily: "monospace" },
  xpBarBg: {
    height: 6,
    backgroundColor: "#1f2937",
    borderRadius: 3,
    overflow: "hidden",
  },

  // Sections
  section: {
    marginBottom: 30,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#1f2937",
    paddingBottom: 10,
    marginBottom: 16,
  },
  sectionEmoji: { fontSize: 24 },
  sectionTitle: { fontSize: 20, fontWeight: "bold", color: "#fff" },

  // Grid System (FlexWrap)
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },

  // Skill Cards
  skillCard: {
    width: "48%", // تقريباً نصف الشاشة مع وجود gap
    backgroundColor: "#111827",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#374151",
    padding: 16,
  },
  skillHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  skillName: {
    color: "#f3f4f6",
    fontWeight: "bold",
    fontSize: 14,
    flex: 1,
    textAlign: "left",
  },
  skillBadge: {
    backgroundColor: "#1f2937",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#374151",
  },
  skillBadgeText: {
    color: "#818cf8",
    fontSize: 10,
    fontWeight: "bold",
  },
  skillProgress: { gap: 4 },
  skillStats: { flexDirection: "row", justifyContent: "space-between" },
  skillStatText: { color: "#6b7280", fontSize: 9 },
  progressBarBg: {
    height: 6,
    backgroundColor: "#1f2937",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressBarFill: { height: "100%", borderRadius: 3 },

  // Empty State
  emptyState: {
    padding: 30,
    backgroundColor: "rgba(17, 24, 39, 0.5)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#374151",
    borderStyle: "dashed",
    alignItems: "center",
  },
  emptyText: { color: "#9ca3af" },

  // Achievements
  achieveCard: {
    width: "48%",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    position: "relative",
    overflow: "hidden",
  },
  achieveUnlocked: {
    backgroundColor: "#111827", // Darker background for unlocked to make gold pop
    borderColor: "rgba(234, 179, 8, 0.3)", // Gold border
  },
  achieveLocked: {
    backgroundColor: "#111827",
    borderColor: "#1f2937",
    opacity: 0.6,
  },
  cornerDecoration: {
    position: "absolute",
    top: -10,
    right: -10,
    width: 40,
    height: 40,
    backgroundColor: "rgba(234, 179, 8, 0.1)",
    borderRadius: 20,
  },
  achieveHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  achieveTitle: {
    fontSize: 13,
    fontWeight: "bold",
    flex: 1,
    textAlign: "left",
  },
  achieveDesc: {
    color: "#9ca3af",
    fontSize: 11,
    lineHeight: 16,
    textAlign: "left",
  },
});
