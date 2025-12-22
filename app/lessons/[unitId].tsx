import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../../context/AuthProvider";
import { OfflineService } from "../../lib/offline";
import { supabase } from "../../lib/supabase";

const CONFIDENCE_LEVELS = [
  {
    value: "🤯",
    label: "ضائع",
    color: "rgba(220, 38, 38, 0.2)",
    border: "#ef4444",
  },
  {
    value: "🤔",
    label: "غير متأكد",
    color: "rgba(234, 88, 12, 0.2)",
    border: "#f97316",
  },
  {
    value: "😐",
    label: "عادي",
    color: "rgba(202, 138, 4, 0.2)",
    border: "#eab308",
  },
  {
    value: "🙂",
    label: "جيد",
    color: "rgba(37, 99, 235, 0.2)",
    border: "#3b82f6",
  },
  {
    value: "😎",
    label: "واثق",
    color: "rgba(22, 163, 74, 0.2)",
    border: "#22c55e",
  },
];

type Lesson = {
  id: string;
  title: string;
  xp_value: number;
  completed: boolean;
  note: string | null;
  confidence: string | null;
  isNoteDirty?: boolean;
};

export default function UnitLessonsScreen() {
  const { unitId, unitTitle } = useLocalSearchParams<{
    unitId: string;
    unitTitle: string;
  }>();
  const { user, profile } = useAuth();

  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

  // جلب البيانات
  // app/lessons/[unitId].tsx

  useEffect(() => {
    let isMounted = true; // لمنع تحديث الحالة إذا خرج المستخدم من الصفحة

    const loadData = async () => {
      if (!user) return;
      
      const LESSONS_KEY = OfflineService.KEYS.LESSONS(unitId);
      const PROGRESS_KEY = OfflineService.KEYS.PROGRESS;

      // 1. ⚡ الخطوة السريعة: جلب وعرض البيانات المحلية فوراً
      const cachedLessons = await OfflineService.getData(LESSONS_KEY);
      const cachedProgress = await OfflineService.getData(PROGRESS_KEY) || [];

      // دالة دمج البيانات (موجودة سابقاً)
      const mergeData = (lessonsData: any[], progressData: any[]) => {
        return lessonsData.map(l => {
          const p = progressData.find((item: any) => item.lesson_id === l.id);
          return {
            ...l,
            completed: p?.completed || false,
            note: p?.note || null,
            confidence: p?.confidence || null,
            isNoteDirty: false
          };
        });
      };

      if (cachedLessons && isMounted) {
        setLessons(mergeData(cachedLessons, cachedProgress));
        setLoading(false); // <--- أوقف التحميل فوراً إذا وجدنا كاش!
      }

      // 2. 🌐 الخطوة البطيئة: التحديث من السيرفر في الخلفية
      const isOnline = await OfflineService.isConnected();
      if (isOnline) {
        // لا نعيد تفعيل setLoading(true) هنا لكي لا يظهر المؤشر الدوار مرة أخرى
        
        const { data: lessonsData } = await supabase
          .from('lessons')
          .select('id, title, xp_value, order')
          .eq('unit_id', unitId)
          .order('order');

        if (lessonsData && isMounted) {
          // جلب التقدم الحديث
          const { data: progressData } = await supabase
            .from('user_lesson_progress')
            .select('*')
            .eq('user_id', user.id)
            .in('lesson_id', lessonsData.map(l => l.id));
          
          const finalProgress = progressData || [];
          
          // تحديث الواجهة بصمت
          setLessons(mergeData(lessonsData, finalProgress));
          
          // تحديث الكاش للمرة القادمة
          await OfflineService.saveData(LESSONS_KEY, lessonsData);
          const newProgressCache = [
            ...cachedProgress.filter((p: any) => !finalProgress.find((fp: any) => fp.lesson_id === p.lesson_id)),
            ...finalProgress
          ];
          await OfflineService.saveData(PROGRESS_KEY, newProgressCache);
        }
      }
      
      // إذا لم يكن هناك كاش ولم نكن متصلين، نوقف التحميل هنا
      if (isMounted) setLoading(false);
    };

    loadData();

    return () => { isMounted = false; };
  }, [unitId, user]);
  // --- الدوال التفاعلية ---

  const handleToggleComplete = async (
    lessonId: string,
    currentStatus: boolean
  ) => {
    if (!user) return;
    const newStatus = !currentStatus;

    // Optimistic Update
    setLessons((prev) =>
      prev.map((l) => (l.id === lessonId ? { ...l, completed: newStatus } : l))
    );

    // Offline Handling
    const isOnline = await OfflineService.isConnected();
    if (isOnline) {
      const { error } = await supabase
        .from("user_lesson_progress")
        .upsert(
          { user_id: user.id, lesson_id: lessonId, completed: newStatus },
          { onConflict: "user_id, lesson_id" }
        );
      if (error) {
        // Revert
        setLessons((prev) =>
          prev.map((l) =>
            l.id === lessonId ? { ...l, completed: currentStatus } : l
          )
        );
        Alert.alert("خطأ", "فشل التحديث");
      }
    } else {
      // Add to Queue
      await OfflineService.addToQueue({
        type: "TOGGLE_COMPLETE",
        payload: { lessonId, status: newStatus },
      });
      // Update local progress cache
      updateLocalProgressCache(lessonId, { completed: newStatus });
    }
  };

  const handleChangeConfidence = async (
    lessonId: string,
    newConfidence: string
  ) => {
    if (!user) return;
    setLessons((prev) =>
      prev.map((l) =>
        l.id === lessonId ? { ...l, confidence: newConfidence } : l
      )
    );

    // نفس منطق الأوفلاين (يمكنك اختصاره بدالة موحدة لاحقاً)
    const isOnline = await OfflineService.isConnected();
    if (isOnline) {
      await supabase
        .from("user_lesson_progress")
        .upsert(
          { user_id: user.id, lesson_id: lessonId, confidence: newConfidence },
          { onConflict: "user_id, lesson_id" }
        );
    } else {
      // هنا سنحتاج لإضافة نوع جديد للطابور أو دمج التحديثات، للتبسيط سنكتفي بالتحديث المحلي الآن
      updateLocalProgressCache(lessonId, { confidence: newConfidence });
    }
  };

  const handleNoteChange = (lessonId: string, text: string) => {
    setLessons((prev) =>
      prev.map((l) =>
        l.id === lessonId ? { ...l, note: text, isNoteDirty: true } : l
      )
    );
  };

  const handleSaveNote = async (lessonId: string) => {
    if (!user) return;
    const lesson = lessons.find((l) => l.id === lessonId);
    if (!lesson) return;

    const isOnline = await OfflineService.isConnected();

    // إخفاء الزر فوراً
    setLessons((prev) =>
      prev.map((l) => (l.id === lessonId ? { ...l, isNoteDirty: false } : l))
    );

    if (isOnline) {
      const { error } = await supabase.from("user_lesson_progress").upsert(
        { user_id: user.id, lesson_id: lessonId, note: lesson.note }, // نحتاج لإرسال completed و confidence أيضاً لتجنب مسحها إذا كان upsert يستبدل، لكن في supabase التحديث الجزئي يعمل إذا السجل موجود
        { onConflict: "user_id, lesson_id" }
      );
      if (error) Alert.alert("خطأ", "فشل حفظ الملاحظة");
    } else {
      updateLocalProgressCache(lessonId, { note: lesson.note });
      Alert.alert("تم الحفظ", "سيتم المزامنة عند عودة الإنترنت");
    }
  };

  // مساعد لتحديث كاش التقدم
  const updateLocalProgressCache = async (lessonId: string, updates: any) => {
    const currentCache =
      (await OfflineService.getData(OfflineService.KEYS.PROGRESS)) || [];
    const index = currentCache.findIndex((p: any) => p.lesson_id === lessonId);

    let newCache;
    if (index > -1) {
      newCache = [...currentCache];
      newCache[index] = { ...newCache[index], ...updates };
    } else {
      newCache = [...currentCache, { lesson_id: lessonId, ...updates }];
    }
    await OfflineService.saveData(OfflineService.KEYS.PROGRESS, newCache);
  };

  // حذف الدرس (أدمن)
  const handleDeleteLesson = (lessonId: string) => {
    Alert.alert("حذف", "هل أنت متأكد؟", [
      { text: "إلغاء" },
      {
        text: "حذف",
        style: "destructive",
        onPress: async () => {
          await supabase.from("lessons").delete().eq("id", lessonId);
          setLessons((prev) => prev.filter((l) => l.id !== lessonId));
        },
      },
    ]);
  };

  // --- التصميم (Render Item) ---
  const renderLesson = ({ item }: { item: Lesson }) => (
    <View style={[styles.card, item.completed && styles.cardCompleted]}>
      {/* شريط علوي ملون */}
      <View
        style={[
          styles.statusBar,
          item.completed ? styles.statusCompleted : styles.statusPending,
        ]}
      />

      <View style={styles.cardContent}>
        {/* العنوان والزر */}
        <View style={styles.headerRow}>
          <View style={styles.titleContainer}>
            <Text
              style={[styles.title, item.completed && styles.titleCompleted]}
            >
              {item.title}
            </Text>
            <View style={styles.xpBadge}>
              <Text style={styles.xpText}>{item.xp_value} XP</Text>
              {item.completed && <Text style={styles.checkIcon}>✓</Text>}
            </View>
          </View>

          <TouchableOpacity
            onPress={() => handleToggleComplete(item.id, item.completed)}
            style={[
              styles.actionButton,
              item.completed ? styles.btnUndo : styles.btnComplete,
            ]}
          >
            <Text
              style={[styles.btnText, item.completed && { color: "#d1d5db" }]}
            >
              {item.completed ? "تراجع" : "إتمام"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* زر الحذف للأدمن (مطلق) */}
        {profile?.is_admin && (
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={() => handleDeleteLesson(item.id)}
          >
            <Ionicons name="trash" size={14} color="#fff" />
          </TouchableOpacity>
        )}

        <View style={styles.divider} />

        {/* مستويات الثقة */}
        <View style={styles.section}>
          <Text style={styles.label}>مستوى الفهم:</Text>
          <View style={styles.confidenceRow}>
            {CONFIDENCE_LEVELS.map((lvl) => (
              <TouchableOpacity
                key={lvl.value}
                onPress={() => handleChangeConfidence(item.id, lvl.value)}
                style={[
                  styles.confBtn,
                  item.confidence === lvl.value && {
                    backgroundColor: lvl.color,
                    borderColor: lvl.border,
                  },
                ]}
              >
                <Text style={{ fontSize: 18 }}>{lvl.value}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* الملاحظات */}
        <View style={styles.section}>
          <View style={styles.noteHeader}>
            <Text style={styles.label}>ملاحظات:</Text>
            {item.isNoteDirty && (
              <Text style={styles.unsavedText}>● غير محفوظ</Text>
            )}
          </View>

          <View style={styles.noteContainer}>
            <TextInput
              style={styles.input}
              multiline
              placeholder="اكتب هنا..."
              placeholderTextColor="#6b7280"
              value={item.note || ""}
              onChangeText={(text) => handleNoteChange(item.id, text)}
            />
            {item.isNoteDirty && (
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={() => handleSaveNote(item.id)}
              >
                <Text style={styles.saveBtnText}>حفظ</Text>
                <Ionicons name="save-outline" size={14} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      keyboardVerticalOffset={100}
    >
      <View style={styles.container}>
        <Stack.Screen
          options={{
            title: unitTitle || "الدروس",
            headerStyle: { backgroundColor: "#111827" },
            headerTintColor: "#fff",
            headerBackTitle: "",
          }}
        />

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#4f46e5"
            style={{ marginTop: 50 }}
          />
        ) : (
          <FlatList
            data={lessons}
            renderItem={renderLesson}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            ListEmptyComponent={
              <Text style={styles.emptyText}>لا توجد دروس.</Text>
            }
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#111827" },
  list: { padding: 16, paddingBottom: 40 },
  emptyText: { color: "#6b7280", textAlign: "center", marginTop: 40 },

  card: {
    backgroundColor: "#1f2937",
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#374151",
  },
  cardCompleted: {
    backgroundColor: "rgba(6, 78, 59, 0.3)", // Green tint
    borderColor: "#065f46",
  },

  statusBar: { height: 4, width: "100%" },
  statusPending: { backgroundColor: "#374151" },
  statusCompleted: { backgroundColor: "#10b981" },

  cardContent: { padding: 16 },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  titleContainer: { flex: 1, marginRight: 10 },
  title: { fontSize: 16, fontWeight: "bold", color: "#fff", marginBottom: 6 },
  titleCompleted: { color: "#9ca3af", textDecorationLine: "line-through" },

  xpBadge: { flexDirection: "row", alignItems: "center", gap: 6 },
  xpText: {
    fontSize: 12,
    color: "#9ca3af",
    backgroundColor: "#374151",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  checkIcon: { color: "#10b981", fontWeight: "bold" },

  actionButton: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  btnComplete: { backgroundColor: "#4f46e5" },
  btnUndo: {
    backgroundColor: "#374151",
    borderWidth: 1,
    borderColor: "#4b5563",
  },
  btnText: { color: "#fff", fontSize: 12, fontWeight: "bold" },

  deleteBtn: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "#dc2626",
    padding: 4,
    borderRadius: 4,
  },

  divider: { height: 1, backgroundColor: "#374151", marginVertical: 12 },

  section: { marginBottom: 12 },
  label: {
    fontSize: 10,
    color: "#9ca3af",
    fontWeight: "bold",
    textTransform: "uppercase",
    marginBottom: 8,
  },

  confidenceRow: { flexDirection: "row", justifyContent: "space-between" },
  confBtn: {
    width: 36,
    height: 36,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#374151",
    backgroundColor: "#111827",
  },

  noteHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  unsavedText: { fontSize: 10, color: "#fbbf24" },

  noteContainer: { position: "relative" },
  input: {
    backgroundColor: "rgba(17, 24, 39, 0.5)",
    color: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#374151",
    padding: 10,
    fontSize: 14,
    minHeight: 60,
    textAlignVertical: "top", // للنصوص الطويلة في Android
  },
  saveBtn: {
    position: "absolute",
    bottom: 8,
    left: 8,
    backgroundColor: "#4f46e5",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  saveBtnText: { color: "#fff", fontSize: 10, fontWeight: "bold" },
});
