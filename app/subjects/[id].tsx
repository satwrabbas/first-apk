import { Ionicons } from "@expo/vector-icons";
import { router, Stack, useLocalSearchParams } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAuth } from "../../context/AuthProvider";
import { OfflineService } from "../../lib/offline";
import { supabase } from "../../lib/supabase";

type Unit = {
  id: string;
  title: string;
};

export default function SubjectUnitsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>(); // معرف المادة
  const { profile } = useAuth();

  const [units, setUnits] = useState<Unit[]>([]);
  const [subjectName, setSubjectName] = useState("");
  const [loading, setLoading] = useState(true);

  // app/subjects/[id].tsx

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      const UNITS_KEY = `cache_units_${id}`;
      const SUB_NAME_KEY = `cache_sub_name_${id}`;

      // 1. الكاش أولاً
      const cachedName = await OfflineService.getData(SUB_NAME_KEY);
      const cachedUnits = await OfflineService.getData(UNITS_KEY);
      
      if (cachedName && isMounted) setSubjectName(cachedName);
      if (cachedUnits && isMounted) {
        setUnits(cachedUnits);
        setLoading(false); // <--- السرعة هنا
      }

      // 2. الشبكة في الخلفية
      const isOnline = await OfflineService.isConnected();
      if (isOnline) {
        const { data: subData } = await supabase.from('subjects').select('name').eq('id', id).single();
        if (subData) {
           if (isMounted) setSubjectName(subData.name);
           OfflineService.saveData(SUB_NAME_KEY, subData.name);
        }

        const { data: unitsData } = await supabase
          .from('units').select('id, title').eq('subject_id', id).order('order', { ascending: true });
        
        if (unitsData) {
          if (isMounted) setUnits(unitsData);
          OfflineService.saveData(UNITS_KEY, unitsData);
        }
      }
      if (isMounted) setLoading(false);
    };

    if (id) loadData();
    return () => { isMounted = false; };
  }, [id]);
  // حذف الوحدة (أدمن)
  const handleDeleteUnit = (unitId: string) => {
    Alert.alert("حذف الوحدة", "هل أنت متأكد؟ سيتم حذف جميع الدروس داخلها.", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "حذف",
        style: "destructive",
        onPress: async () => {
          const { error } = await supabase
            .from("units")
            .delete()
            .eq("id", unitId);
          if (!error) {
            setUnits((prev) => prev.filter((u) => u.id !== unitId));
            // تحديث الكاش
            const newUnits = units.filter((u) => u.id !== unitId);
            await OfflineService.saveData(`cache_units_${id}`, newUnits);
          } else {
            Alert.alert("خطأ", error.message);
          }
        },
      },
    ]);
  };

  const renderUnit = ({ item }: { item: Unit }) => (
    <View style={styles.cardContainer}>
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.7}
        onPress={() =>
          // نمرر الـ ID والعنوان للصفحة التالية (لتجنب شلال الطلبات)
          router.push({
            pathname: "/lessons/[unitId]",
            params: { unitId: item.id, unitTitle: item.title },
          })
        }
      >
        <View style={styles.cardContent}>
          <View style={styles.numberBox}>
            {/* رقم الوحدة (مجرد رقم تسلسلي جمالي) */}
            <Text style={styles.numberText}>#</Text>
          </View>
          <Text style={styles.cardTitle}>{item.title}</Text>
        </View>

        <View style={styles.actionRow}>
          <Text style={styles.actionText}>عرض الدروس</Text>
          <Ionicons
            name="arrow-back"
            size={16}
            color="#818cf8"
            style={{ transform: [{ rotate: "180deg" }] }}
          />
        </View>
      </TouchableOpacity>

      {/* زر الحذف للأدمن */}
      {profile?.is_admin && (
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDeleteUnit(item.id)}
        >
          <Ionicons name="trash-outline" size={16} color="#fff" />
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {/* 
        تخصيص الشريط العلوي:
        نضع اسم المادة كعنوان للصفحة
      */}
      <Stack.Screen
        options={{
          title: loading ? "..." : subjectName,
          headerStyle: { backgroundColor: "#111827" },
          headerTintColor: "#fff",
          headerBackTitle: "عودة", // يظهر في iOS
        }}
      />

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      ) : (
        <FlatList
          data={units}
          renderItem={renderUnit}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>لا توجد وحدات في هذه المادة.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111827",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  list: {
    padding: 20,
  },
  cardContainer: {
    marginBottom: 16,
    position: "relative",
  },
  card: {
    backgroundColor: "#1f2937",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#374151",
    flexDirection: "column",
    gap: 16,
  },
  cardContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  numberBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "rgba(79, 70, 229, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  numberText: {
    color: "#818cf8",
    fontWeight: "bold",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
    flex: 1, // للسماح للنص بالالتفاف
    lineHeight: 24,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 6,
    borderTopWidth: 1,
    borderTopColor: "#374151",
    paddingTop: 12,
  },
  actionText: {
    color: "#818cf8",
    fontSize: 14,
    fontWeight: "500",
  },

  // زر الحذف
  deleteButton: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "#dc2626",
    padding: 6,
    borderRadius: 6,
    zIndex: 10,
  },

  // فارغ
  emptyContainer: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#374151",
    borderStyle: "dashed",
    borderRadius: 12,
    marginTop: 20,
  },
  emptyText: {
    color: "#9ca3af",
  },
});
