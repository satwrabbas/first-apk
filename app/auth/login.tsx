// app/auth/login.tsx

import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  ActivityIndicator, 
  KeyboardAvoidingView, 
  Platform,
  TouchableWithoutFeedback,
  Keyboard
} from 'react-native';
import { supabase } from '../../lib/supabase'; // تأكد من مسار ملف Supabase
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons'; // للأيقونات (اختياري، للجمالية)
// بدلاً من '../context/AuthProvider'
import { useAuth } from '../../context/AuthProvider';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false); // لحالة التحميل

  // دالة تسجيل الدخول
  const handleSignIn = async () => {
    if (!email || !password) {
      Alert.alert("تنبيه", "الرجاء ملء جميع الحقول");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) {
      Alert.alert("خطأ في تسجيل الدخول", error.message);
    } else {
      // توجيه للداشبورد (سننشئها لاحقاً)
      // replace تمنع المستخدم من العودة لصفحة الدخول بالزر الخلفي
      router.replace('/dashboard'); 
    }
    setLoading(false);
  };

  // دالة إنشاء الحساب
  const handleSignUp = async () => {
    if (!email || !password) {
      Alert.alert("تنبيه", "الرجاء ملء جميع الحقول");
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: email,
      password: password,
    });

    if (error) {
      Alert.alert("خطأ في إنشاء الحساب", error.message);
    } else {
      Alert.alert(
        "تم بنجاح!",
        "تم إنشاء الحساب. الرجاء التحقق من بريدك الإلكتروني لتفعيله."
      );
    }
    setLoading(false);
  };

  return (
    // KeyboardAvoidingView يرفع الشاشة عند ظهور الكيبورد
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      {/* لإغلاق الكيبورد عند الضغط في أي مكان فارغ */}
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.inner}>
          
          {/* زر العودة */}
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>

          <View style={styles.headerContainer}>
            <Text style={styles.title}>أهلاً بك مجدداً 👋</Text>
            <Text style={styles.subtitle}>سجل دخولك لمتابعة تقدمك الدراسي</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>البريد الإلكتروني</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="name@example.com"
                placeholderTextColor="#6b7280"
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>كلمة المرور</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor="#6b7280"
                secureTextEntry
              />
            </View>

            {/* زر تسجيل الدخول */}
            <TouchableOpacity 
              style={[styles.button, styles.primaryButton]} 
              onPress={handleSignIn}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.primaryButtonText}>تسجيل الدخول</Text>
              )}
            </TouchableOpacity>

            {/* فاصل */}
            <View style={styles.dividerContainer}>
              <View style={styles.divider} />
              <Text style={styles.dividerText}>أو</Text>
              <View style={styles.divider} />
            </View>

            {/* زر إنشاء حساب */}
            <TouchableOpacity 
              style={[styles.button, styles.secondaryButton]} 
              onPress={handleSignUp}
              disabled={loading}
            >
              <Text style={styles.secondaryButtonText}>إنشاء حساب جديد</Text>
            </TouchableOpacity>
          </View>

        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827', // Dark background
  },
  inner: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  backButton: {
    position: 'absolute',
    top: 60,
    left: 24,
    zIndex: 10,
    padding: 8,
    backgroundColor: '#1f2937',
    borderRadius: 50,
  },
  headerContainer: {
    marginBottom: 32,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#9ca3af',
    textAlign: 'center',
  },
  form: {
    width: '100%',
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    color: '#d1d5db',
    marginBottom: 8,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'right', // للمحاذاة العربية
  },
  input: {
    backgroundColor: '#1f2937',
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 12,
    padding: 16,
    color: '#fff',
    fontSize: 16,
    textAlign: 'right', // للكتابة بالعربية
  },
  button: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  primaryButton: {
    backgroundColor: '#4f46e5',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#374151',
  },
  dividerText: {
    color: '#9ca3af',
    paddingHorizontal: 16,
    fontSize: 14,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#4f46e5',
  },
  secondaryButtonText: {
    color: '#818cf8',
    fontWeight: 'bold',
    fontSize: 16,
  },
});