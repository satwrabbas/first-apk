import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { supabase } from './supabase';

// مفاتيح التخزين
const KEYS = {
  SUBJECTS: 'cache_subjects',
  UNITS: (id: string) => `cache_units_${id}`,
  LESSONS: (id: string) => `cache_lessons_${id}`,
  PROGRESS: 'cache_user_progress',
  PENDING_ACTIONS: 'queue_pending_actions', // طابور العمليات المعلقة
};

export const OfflineService = {
  // --- 1. فحص الاتصال ---
  isConnected: async () => {
    const state = await NetInfo.fetch();
    return state.isConnected && state.isInternetReachable;
  },

  // --- 2. إدارة المحتوى (حفظ وقراءة) ---
  saveData: async (key: string, data: any) => {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(data));
    } catch (e) { console.error('Error saving local data', e); }
  },

  getData: async (key: string) => {
    try {
      const data = await AsyncStorage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (e) { return null; }
  },

  // --- 3. إدارة طابور المزامنة (Queue) ---
  addToQueue: async (action: { type: 'TOGGLE_COMPLETE' | 'SAVE_NOTE', payload: any }) => {
    const currentQueue = await OfflineService.getData(KEYS.PENDING_ACTIONS) || [];
    currentQueue.push(action);
    await OfflineService.saveData(KEYS.PENDING_ACTIONS, currentQueue);
  },

  // --- 4. عملية المزامنة (القلب النابض) ---
  syncChanges: async (userId: string) => {
    const connected = await OfflineService.isConnected();
    if (!connected) return; // لا يوجد نت، لا تفعل شيئاً

    // أ) إرسال العمليات المعلقة
    const queue = await OfflineService.getData(KEYS.PENDING_ACTIONS) || [];
    if (queue.length > 0) {
      console.log(`Syncing ${queue.length} actions...`);
      
      for (const action of queue) {
        if (action.type === 'TOGGLE_COMPLETE') {
          const { lessonId, status } = action.payload;
          await supabase.from('user_lesson_progress').upsert(
            { user_id: userId, lesson_id: lessonId, completed: status },
            { onConflict: 'user_id, lesson_id' }
          );
        }
        // يمكن إضافة منطق الملاحظات هنا أيضاً
      }
      
      // تفريغ الطابور بعد النجاح
      await OfflineService.saveData(KEYS.PENDING_ACTIONS, []);
    }

    // ب) تحديث البيانات المحلية من السيرفر (لضمان التطابق)
    // سنجلب كل تقدم المستخدم دفعة واحدة ونحدثه محلياً
    const { data: latestProgress } = await supabase
      .from('user_lesson_progress')
      .select('lesson_id, completed, note, confidence')
      .eq('user_id', userId);
      
    if (latestProgress) {
      await OfflineService.saveData(KEYS.PROGRESS, latestProgress);
    }
  },
  
  KEYS // تصدير المفاتيح لاستخدامها في الصفحات
};