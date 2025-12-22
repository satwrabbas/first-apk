import { Ionicons } from "@expo/vector-icons";
import { router, Stack } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../../context/AuthProvider";
import { supabase } from "../../lib/supabase";

type Subject = { id: string; name: string };
type Unit = { id: string; title: string };

export default function AdminScreen() {
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(true);

  // Data
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [unitsForLesson, setUnitsForLesson] = useState<Unit[]>([]);

  // Inputs
  const [subjectName, setSubjectName] = useState("");
  const [unitSubjectId, setUnitSubjectId] = useState("");
  const [unitTitle, setUnitTitle] = useState("");
  const [unitOrder, setUnitOrder] = useState("1");

  const [lessonSubjectId, setLessonSubjectId] = useState("");
  const [lessonUnitId, setLessonUnitId] = useState("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonXP, setLessonXP] = useState("100");
  const [lessonOrder, setLessonOrder] = useState("1");

  // Modals for Selection
  const [showSubjectModal, setShowSubjectModal] = useState<
    "unit" | "lesson" | null
  >(null);
  const [showUnitModal, setShowUnitModal] = useState(false);

  useEffect(() => {
    if (!user) return;
    const checkAdmin = async () => {
      if (profile?.is_admin) {
        const { data } = await supabase
          .from("subjects")
          .select("*")
          .order("name");
        if (data) setSubjects(data);
      } else {
        Alert.alert("خطأ", "ليس لديك صلاحية المدير");
        router.replace("/dashboard");
      }
      setLoading(false);
    };
    checkAdmin();
  }, [user, profile]);

  useEffect(() => {
    const fetchUnits = async () => {
      if (!lessonSubjectId) {
        setUnitsForLesson([]);
        return;
      }
      const { data } = await supabase
        .from("units")
        .select("id, title")
        .eq("subject_id", lessonSubjectId)
        .order("order");
      if (data) setUnitsForLesson(data);
    };
    fetchUnits();
  }, [lessonSubjectId]);

  // Handlers
  const handleAddSubject = async () => {
    if (!subjectName) return;
    const { error } = await supabase
      .from("subjects")
      .insert({ name: subjectName });
    if (!error) {
      Alert.alert("نجاح", "تمت إضافة المادة");
      setSubjectName("");
      const { data } = await supabase
        .from("subjects")
        .select("*")
        .order("name");
      if (data) setSubjects(data);
    } else Alert.alert("خطأ", error.message);
  };

  const handleAddUnit = async () => {
    if (!unitTitle || !unitSubjectId) return;
    const { error } = await supabase.from("units").insert({
      title: unitTitle,
      subject_id: unitSubjectId,
      order: parseInt(unitOrder),
    });
    if (!error) {
      Alert.alert("نجاح", "تمت إضافة الوحدة");
      setUnitTitle("");
      setUnitOrder((prev) => (parseInt(prev) + 1).toString());
    } else Alert.alert("خطأ", error.message);
  };

  const handleAddLesson = async () => {
    if (!lessonTitle || !lessonUnitId) return;
    const { error } = await supabase.from("lessons").insert({
      title: lessonTitle,
      unit_id: lessonUnitId,
      xp_value: parseInt(lessonXP),
      order: parseInt(lessonOrder),
    });
    if (!error) {
      Alert.alert("نجاح", "تمت إضافة الدرس");
      setLessonTitle("");
      setLessonOrder((prev) => (parseInt(prev) + 1).toString());
    } else Alert.alert("خطأ", error.message);
  };

  if (loading)
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );

  // مكون فرعي للقائمة المنسدلة (Modal)
  const SelectionModal = ({
    visible,
    data,
    onClose,
    onSelect,
    titleKey,
  }: any) => (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>اختر...</Text>
          <FlatList
            data={data}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.modalItem}
                onPress={() => {
                  onSelect(item);
                  onClose();
                }}
              >
                <Text style={styles.modalItemText}>{item[titleKey]}</Text>
              </TouchableOpacity>
            )}
          />
          <TouchableOpacity style={styles.modalClose} onPress={onClose}>
            <Text style={styles.modalCloseText}>إغلاق</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Stack.Screen
        options={{
          title: "لوحة التحكم",
          headerStyle: { backgroundColor: "#111827" },
          headerTintColor: "#fff",
        }}
      />

      <Text style={styles.header}>🛠️ الإدارة</Text>

      {/* 1. إضافة مادة */}
      <View style={styles.card}>
        <Text style={[styles.cardTitle, { color: "#60a5fa" }]}>
          1. إضافة مادة
        </Text>
        <TextInput
          style={styles.input}
          placeholder="اسم المادة"
          placeholderTextColor="#6b7280"
          value={subjectName}
          onChangeText={setSubjectName}
        />
        <TouchableOpacity
          style={[styles.btn, { backgroundColor: "#2563eb" }]}
          onPress={handleAddSubject}
        >
          <Text style={styles.btnText}>حفظ المادة</Text>
        </TouchableOpacity>
      </View>

      {/* 2. إضافة وحدة */}
      <View style={styles.card}>
        <Text style={[styles.cardTitle, { color: "#4ade80" }]}>
          2. إضافة وحدة
        </Text>

        <TouchableOpacity
          style={styles.selectBtn}
          onPress={() => setShowSubjectModal("unit")}
        >
          <Text style={styles.selectBtnText}>
            {unitSubjectId
              ? subjects.find((s) => s.id === unitSubjectId)?.name
              : "اختر المادة..."}
          </Text>
          <Ionicons name="chevron-down" size={16} color="#9ca3af" />
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="عنوان الوحدة"
          placeholderTextColor="#6b7280"
          value={unitTitle}
          onChangeText={setUnitTitle}
        />
        <TextInput
          style={styles.input}
          placeholder="الترتيب"
          placeholderTextColor="#6b7280"
          value={unitOrder}
          onChangeText={setUnitOrder}
          keyboardType="numeric"
        />
        <TouchableOpacity
          style={[styles.btn, { backgroundColor: "#16a34a" }]}
          onPress={handleAddUnit}
        >
          <Text style={styles.btnText}>حفظ الوحدة</Text>
        </TouchableOpacity>
      </View>

      {/* 3. إضافة درس */}
      <View style={styles.card}>
        <Text style={[styles.cardTitle, { color: "#c084fc" }]}>
          3. إضافة درس
        </Text>

        <TouchableOpacity
          style={styles.selectBtn}
          onPress={() => setShowSubjectModal("lesson")}
        >
          <Text style={styles.selectBtnText}>
            {lessonSubjectId
              ? subjects.find((s) => s.id === lessonSubjectId)?.name
              : "1. اختر المادة..."}
          </Text>
          <Ionicons name="chevron-down" size={16} color="#9ca3af" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.selectBtn, !lessonSubjectId && { opacity: 0.5 }]}
          onPress={() => lessonSubjectId && setShowUnitModal(true)}
          disabled={!lessonSubjectId}
        >
          <Text style={styles.selectBtnText}>
            {lessonUnitId
              ? unitsForLesson.find((u) => u.id === lessonUnitId)?.title
              : "2. اختر الوحدة..."}
          </Text>
          <Ionicons name="chevron-down" size={16} color="#9ca3af" />
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="عنوان الدرس"
          placeholderTextColor="#6b7280"
          value={lessonTitle}
          onChangeText={setLessonTitle}
        />

        <View style={{ flexDirection: "row", gap: 10 }}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="XP"
            placeholderTextColor="#6b7280"
            value={lessonXP}
            onChangeText={setLessonXP}
            keyboardType="numeric"
          />
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="ترتيب"
            placeholderTextColor="#6b7280"
            value={lessonOrder}
            onChangeText={setLessonOrder}
            keyboardType="numeric"
          />
        </View>

        <TouchableOpacity
          style={[
            styles.btn,
            { backgroundColor: "#9333ea" },
            !lessonUnitId && { opacity: 0.5 },
          ]}
          onPress={handleAddLesson}
          disabled={!lessonUnitId}
        >
          <Text style={styles.btnText}>حفظ الدرس</Text>
        </TouchableOpacity>
      </View>

      {/* Modals */}
      <SelectionModal
        visible={!!showSubjectModal}
        data={subjects}
        titleKey="name"
        onClose={() => setShowSubjectModal(null)}
        onSelect={(item: Subject) => {
          if (showSubjectModal === "unit") setUnitSubjectId(item.id);
          else {
            setLessonSubjectId(item.id);
            setLessonUnitId("");
          }
        }}
      />

      <SelectionModal
        visible={showUnitModal}
        data={unitsForLesson}
        titleKey="title"
        onClose={() => setShowUnitModal(false)}
        onSelect={(item: Unit) => setLessonUnitId(item.id)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#111827" },
  content: { padding: 20, paddingBottom: 40 },
  center: {
    flex: 1,
    backgroundColor: "#111827",
    justifyContent: "center",
    alignItems: "center",
  },
  header: { fontSize: 24, fontWeight: "bold", color: "#fff", marginBottom: 20 },

  card: {
    backgroundColor: "#1f2937",
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#374151",
    marginBottom: 20,
    gap: 12,
  },
  cardTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 4 },

  input: {
    backgroundColor: "#111827",
    color: "#fff",
    borderWidth: 1,
    borderColor: "#4b5563",
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
  },
  selectBtn: {
    backgroundColor: "#111827",
    borderWidth: 1,
    borderColor: "#4b5563",
    borderRadius: 8,
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  selectBtnText: { color: "#fff" },

  btn: {
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  btnText: { color: "#fff", fontWeight: "bold" },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#1f2937",
    borderRadius: 16,
    maxHeight: "70%",
    padding: 20,
  },
  modalTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
  },
  modalItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#374151",
  },
  modalItemText: { color: "#fff", fontSize: 16 },
  modalClose: {
    marginTop: 16,
    alignItems: "center",
    padding: 12,
    backgroundColor: "#374151",
    borderRadius: 8,
  },
  modalCloseText: { color: "#fff" },
});
