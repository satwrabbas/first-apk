// app/context/AuthProvider.tsx

import { Session, User } from "@supabase/supabase-js";
import React, { createContext, useContext, useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { supabase } from "../lib/supabase";

// تعريف نوع بيانات التقدم (نفس الويب)
export type SubjectProgress = {
  id: string;
  name: string;
  xp: number;
  level: number;
};

// تعريف نوع البروفايل
export type Profile = {
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  total_xp: number;
  is_admin: boolean;
};

type AuthContextType = {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  globalXp: number;
  globalLevel: number;
  subjectsProgress: SubjectProgress[];
  refreshXP: () => Promise<void>;
  updateLocalXP: (amount: number) => void;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  profile: null,
  globalXp: 0,
  globalLevel: 1,
  subjectsProgress: [],
  refreshXP: async () => {},
  updateLocalXP: () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  // Stats
  const [globalXp, setGlobalXp] = useState(0);
  const [globalLevel, setGlobalLevel] = useState(1);
  const [subjectsProgress, setSubjectsProgress] = useState<SubjectProgress[]>(
    []
  );

  const calculateLevel = (xp: number) => Math.floor(1 + Math.sqrt(xp) / 5);

  // دالة جلب البيانات (منسوخة من الويب مع تعديلات طفيفة)
  const fetchXPData = async (userId: string) => {
    // 1. البروفايل
    const { data: profileData } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();
    if (profileData) setProfile(profileData);

    // 2. الـ XP
    const { data: xpData, error } = await supabase
      .from("user_lesson_progress")
      .select(
        `
        lesson_id,
        lessons (
          xp_value,
          units (
            subjects (
              id,
              name
            )
          )
        )
      `
      )
      .eq("user_id", userId)
      .eq("completed", true);

    if (!error && xpData) {
      let total = 0;
      const subjectsMap: Record<string, SubjectProgress> = {};

      xpData.forEach((row: any) => {
        const lesson = row.lessons;
        if (lesson && lesson.units && lesson.units.subjects) {
          const xpVal = lesson.xp_value || 0;
          const subject = lesson.units.subjects;
          total += xpVal;

          if (!subjectsMap[subject.id]) {
            subjectsMap[subject.id] = {
              id: subject.id,
              name: subject.name,
              xp: 0,
              level: 1,
            };
          }
          subjectsMap[subject.id].xp += xpVal;
        }
      });

      const processed = Object.values(subjectsMap).map((s) => ({
        ...s,
        level: calculateLevel(s.xp),
      }));
      setGlobalXp(total);
      setGlobalLevel(calculateLevel(total));
      setSubjectsProgress(processed);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) fetchXPData(session.user.id);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) fetchXPData(session.user.id);
      else {
        setGlobalXp(0);
        setGlobalLevel(1);
        setProfile(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const refreshXP = async () => {
    if (user) await fetchXPData(user.id);
  };

  const updateLocalXP = (amount: number) => {
    setGlobalXp((prev) => {
      const newXp = prev + amount;
      setGlobalLevel(calculateLevel(newXp));
      return newXp;
    });
  };

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#111827",
        }}
      >
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        globalXp,
        globalLevel,
        subjectsProgress,
        refreshXP,
        updateLocalXP,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
