import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage'; // <-- التغيير هنا

// محول لتخزين الجلسة في الجوال


// ضع نفس المفاتيح التي استخدمتها في موقع الويب
const supabaseUrl = "https://glmgqsqcwdeumvmhsvuk.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdsbWdxc3Fjd2RldW12bWhzdnVrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzMjQwMzUsImV4cCI6MjA3NzkwMDAzNX0.K21zOCrkC2HQ-0nKLujiArw4nHPIBa1Ew1KpBtjSjr0";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage, // استخدام المحول الخاص بالجوال
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false, // غير مهم في الجوال
  },
});