import { LinearGradient } from "expo-linear-gradient";
import { router, Stack } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import { useAuth } from "../../context/AuthProvider";
import { supabase } from "../../lib/supabase";

export default function EditProfileScreen() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const [formData, setFormData] = useState({
    username: "",
    full_name: "",
    bio: "",
  });

  useEffect(() => {
    if (!user) return;
    const getProfile = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("username, full_name, bio")
        .eq("id", user.id)
        .single();

      if (data) {
        setFormData({
          username: data.username || "",
          full_name: data.full_name || "",
          bio: data.bio || "",
        });
      }
      setInitialLoading(false);
    };
    getProfile();
  }, [user]);

  const updateProfile = async () => {
    setLoading(true);
    // إخفاء الكيبورد عند الحفظ
    Keyboard.dismiss();

    const { error } = await supabase
      .from("profiles")
      .update({
        username: formData.username,
        full_name: formData.full_name,
        bio: formData.bio,
      })
      .eq("id", user!.id);

    if (error) {
      Alert.alert("خطأ", "فشل تحديث البيانات");
      console.log(error);
    } else {
      Alert.alert("نجاح", "تم تحديث بياناتك بنجاح", [
        { text: "موافق", onPress: () => router.back() }, // العودة للبروفايل
      ]);
    }
    setLoading(false);
  };

  if (initialLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.contentContainer}
        >
          <Stack.Screen options={{ headerShown: false }} />

          <View style={styles.card}>
            {/* الخط الملون العلوي */}
            <LinearGradient
              colors={["#6366f1", "#a855f7", "#ec4899"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.topLine}
            />

            <Text style={styles.title}>تعديل الملف الشخصي</Text>

            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>اسم المستخدم (اللقب)</Text>
                <TextInput
                  style={styles.input}
                  value={formData.username}
                  onChangeText={(text) =>
                    setFormData({ ...formData, username: text })
                  }
                  placeholder="Ahmed_123"
                  placeholderTextColor="#6b7280"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>الاسم الكامل</Text>
                <TextInput
                  style={styles.input}
                  value={formData.full_name}
                  onChangeText={(text) =>
                    setFormData({ ...formData, full_name: text })
                  }
                  placeholder="الاسم الحقيقي"
                  placeholderTextColor="#6b7280"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>نبذة عنك (Bio)</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.bio}
                  onChangeText={(text) =>
                    setFormData({ ...formData, bio: text })
                  }
                  placeholder="اكتب شيئاً مختصراً عنك..."
                  placeholderTextColor="#6b7280"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top" // مهم جداً للأندرويد
                />
              </View>

              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.saveBtn}
                  onPress={updateProfile}
                  disabled={loading}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.saveBtnText}>حفظ التعديلات</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => router.back()}
                >
                  <Text style={styles.cancelBtnText}>إلغاء والعودة</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111827",
  },
  contentContainer: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 20,
  },
  center: {
    flex: 1,
    backgroundColor: "#111827",
    justifyContent: "center",
    alignItems: "center",
  },
  card: {
    backgroundColor: "#1f2937",
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: "#374151",
    overflow: "hidden",
    position: "relative",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  topLine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: 24,
    marginTop: 8,
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    color: "#9ca3af",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "right", // للمحاذاة العربية
  },
  input: {
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#4b5563",
    borderRadius: 12,
    padding: 14,
    color: "#fff",
    fontSize: 16,
    textAlign: "right", // للكتابة العربية
  },
  textArea: {
    minHeight: 100,
  },
  actions: {
    marginTop: 10,
    gap: 12,
  },
  saveBtn: {
    backgroundColor: "#4f46e5",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#4f46e5",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  saveBtnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  cancelBtn: {
    paddingVertical: 12,
    alignItems: "center",
  },
  cancelBtnText: {
    color: "#9ca3af",
    fontSize: 14,
  },
});
