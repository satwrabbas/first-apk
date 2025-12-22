import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../../context/AuthProvider";

export default function MobileHeader() {
  const { user, globalLevel, globalXp, profile } = useAuth();

  // يظهر فقط إذا كان المستخدم مسجلاً
  if (!user) return null;

  const nextLevelXp = Math.pow(globalLevel * 5, 2);
  const currentLevelBaseXp = Math.pow((globalLevel - 1) * 5, 2);
  const progressPercent = Math.min(
    100,
    Math.max(
      0,
      ((globalXp - currentLevelBaseXp) / (nextLevelXp - currentLevelBaseXp)) *
        100
    )
  );

  return (
    <View style={styles.headerContainer}>
      <View style={styles.content}>
        {/* معلومات المستوى */}
        <View style={styles.levelBadge}>
          <Text style={styles.levelText}>{globalLevel}</Text>
        </View>

        {/* شريط التقدم */}
        <View style={styles.progressContainer}>
          <View style={styles.xpTextContainer}>
            <Text style={styles.xpText}>LVL {globalLevel}</Text>
            <Text style={styles.xpText}>{Math.floor(progressPercent)}%</Text>
          </View>
          <View style={styles.progressBarBg}>
            <LinearGradient
              colors={["#3b82f6", "#8b5cf6"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressBarFill, { width: `${progressPercent}%` }]}
            />
          </View>
        </View>

        {/* صورة البروفايل */}
        <TouchableOpacity onPress={() => router.push("/profile")}>
          <View style={styles.avatarContainer}>
            {profile?.avatar_url ? (
              <Image
                source={{ uri: profile.avatar_url }}
                style={styles.avatar}
              />
            ) : (
              <Text style={styles.avatarText}>👤</Text>
            )}
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: "#1f2937",
    paddingTop: 50, // مساحة للـ StatusBar
    paddingBottom: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#374151",
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  levelBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#4f46e5",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#818cf8",
  },
  levelText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 18,
  },
  progressContainer: {
    flex: 1,
    marginHorizontal: 15,
  },
  xpTextContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  xpText: {
    color: "#9ca3af",
    fontSize: 10,
    fontWeight: "bold",
  },
  progressBarBg: {
    height: 6,
    backgroundColor: "#111827",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 3,
  },
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#374151",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#4b5563",
  },
  avatar: {
    width: "100%",
    height: "100%",
  },
  avatarText: {
    fontSize: 20,
  },
});
