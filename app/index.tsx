// app/index.tsx

import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import {
  Dimensions,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../context/AuthProvider"; // تأكد من المسار

const { width } = Dimensions.get("window");

export default function LandingScreen() {
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* 1. الخلفية التفاعلية (بديل للـ div absolute) */}
      <View style={styles.backgroundContainer}>
        <LinearGradient
          colors={["#1e1b4b", "#111827", "#111827"]} // أزرق غامق جداً إلى أسود
          style={styles.gradientBackground}
        />
        {/* كرات ملونة لمحاكاة تأثير الـ Blur */}
        <View
          style={[
            styles.blurCircle,
            {
              top: -100,
              right: -50,
              backgroundColor: "rgba(30, 58, 138, 0.3)",
            },
          ]}
        />
        <View
          style={[
            styles.blurCircle,
            {
              bottom: 100,
              left: -50,
              backgroundColor: "rgba(88, 28, 135, 0.2)",
            },
          ]}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 2. الشعار والنص الترحيبي */}
        <View style={styles.heroSection}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              ✨ طريقك نحو الجامعة يبدأ من هنا
            </Text>
          </View>

          <Text style={styles.title}>
            تفوّق في البكالوريا{"\n"}
            <Text style={styles.highlightText}>في جميع المواد</Text>
          </Text>

          <Text style={styles.description}>
            منصة تعليمية متكاملة تتيح لك تنظيم دراستك لمواد الرياضيات، الفيزياء،
            العلوم، واللغات. تتبع تقدمك، واجمع النقاط، ونافس زملاءك لتكون الأول.
          </Text>
        </View>

        {/* 3. أزرار الإجراء */}
        <View style={styles.actionButtons}>
          {user ? (
            <TouchableOpacity
              style={[styles.button, styles.primaryButton]}
              onPress={() => router.push("/dashboard")}
            >
              <Text style={styles.primaryButtonText}>
                الذهاب للمواد الدراسية 📚
              </Text>
            </TouchableOpacity>
          ) : (
            <>
              {/* في الجوال عادة نرسلهم لنفس شاشة تسجيل الدخول لأن التسجيل وإنشاء الحساب في صفحة واحدة */}
              <TouchableOpacity
                style={[styles.button, styles.whiteButton]}
                onPress={() => router.push("/auth/login")}
              >
                <Text style={styles.whiteButtonText}>أنشئ حساباً مجانياً</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.outlineButton]}
                onPress={() => router.push("/auth/login")}
              >
                <Text style={styles.outlineButtonText}>تسجيل الدخول</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* 4. قسم الميزات (Cards) */}
        <View style={styles.featuresSection}>
          <FeatureCard
            icon="📚"
            title="كل المواد في مكان واحد"
            desc="نظم وقتك بين الرياضيات، الفيزياء، العلوم، واللغات. كل مادة لها مسارها الخاص."
            color="rgba(59, 130, 246, 0.2)" // أزرق
          />
          <FeatureCard
            icon="🧠"
            title="قيم فهمك"
            desc="لا تكتفِ بـ 'تم'. حدد مدى ثقتك في كل درس (من 'ضائع' إلى 'واثق') لتعرف ما يحتاج للمراجعة."
            color="rgba(34, 197, 94, 0.2)" // أخضر
          />
          <FeatureCard
            icon="🏆"
            title="كن الأسطورة"
            desc="طور 'شخصيتك الدراسية'. كل درس تنهيه يزيد من مستواك ويرفع ترتيبك بين الطلاب."
            color="rgba(234, 179, 8, 0.2)" // أصفر
          />
        </View>

        {/* 5. التذييل */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            © 2024 منصة البكالوريا التعليمية.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

// مكون فرعي لبطاقة الميزة
const FeatureCard = ({
  icon,
  title,
  desc,
  color,
}: {
  icon: string;
  title: string;
  desc: string;
  color: string;
}) => (
  <View style={[styles.card, { borderColor: color }]}>
    <View style={[styles.iconContainer, { backgroundColor: color }]}>
      <Text style={styles.icon}>{icon}</Text>
    </View>
    <Text style={styles.cardTitle}>{title}</Text>
    <Text style={styles.cardDesc}>{desc}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#030712", // لون خلفية داكن جداً
  },
  backgroundContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: -1,
  },
  gradientBackground: {
    flex: 1,
  },
  blurCircle: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    opacity: 0.6,
  },
  scrollContent: {
    padding: 24,
    paddingTop: 60,
    alignItems: "center",
  },

  // Hero Section
  heroSection: {
    alignItems: "center",
    marginBottom: 40,
  },
  badge: {
    backgroundColor: "rgba(49, 46, 129, 0.5)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(67, 56, 202, 0.5)",
    marginBottom: 24,
  },
  badgeText: {
    color: "#a5b4fc",
    fontWeight: "600",
    fontSize: 12,
  },
  title: {
    fontSize: 36,
    fontWeight: "900",
    color: "#fff",
    textAlign: "center",
    lineHeight: 44,
    marginBottom: 16,
  },
  highlightText: {
    color: "#818cf8", // لون يماثل الـ gradient في الويب
  },
  description: {
    fontSize: 16,
    color: "#9ca3af",
    textAlign: "center",
    lineHeight: 24,
    maxWidth: width * 0.9,
  },

  // Buttons
  actionButtons: {
    width: "100%",
    gap: 16,
    marginBottom: 60,
  },
  button: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    // ظلال للأزرار
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  primaryButton: {
    backgroundColor: "#4f46e5",
  },
  primaryButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 18,
  },
  whiteButton: {
    backgroundColor: "#fff",
  },
  whiteButtonText: {
    color: "#111827",
    fontWeight: "bold",
    fontSize: 18,
  },
  outlineButton: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#374151",
  },
  outlineButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 18,
  },

  // Features
  featuresSection: {
    width: "100%",
    gap: 20,
    marginBottom: 40,
  },
  card: {
    backgroundColor: "rgba(17, 24, 39, 0.5)",
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    alignItems: "flex-end", // لمحاذاة النص العربي لليمين
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  icon: {
    fontSize: 24,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 8,
    textAlign: "right",
  },
  cardDesc: {
    fontSize: 14,
    color: "#9ca3af",
    textAlign: "right",
    lineHeight: 22,
  },

  // Footer
  footer: {
    borderTopWidth: 1,
    borderTopColor: "#1f2937",
    width: "100%",
    paddingTop: 20,
    alignItems: "center",
  },
  footerText: {
    color: "#4b5563",
    fontSize: 12,
  },
});
