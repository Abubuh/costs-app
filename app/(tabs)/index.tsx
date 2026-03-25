import { useState, useEffect } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet,
  SafeAreaView, Platform, StatusBar
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import InventarioTab from "../../components/tabs/InventarioTab";
import RecetaTab from "../../components/tabs/RecetaTab";
import RecetasGuardadasTab from "../../components/tabs/RecetasGuardadasTab";
// import AjustesModal from "../../components/ui/AjustesModal"; // 🔧 Para uso futuro
import { C } from "../../constants/colors";
import { uid } from "../../utils/helpers";
import { Ingrediente, ResultadoReceta } from "../../types";

const KEYS = {
  ingredientes: "@ingredientes",
  recetas: "@recetas",
};

const TABS = [
  { id: "inventario", label: "Inventario", icon: "📦" },
  { id: "receta",     label: "Calcular",   icon: "🧮" },
];

export default function App() {
  const [tab, setTab] = useState("inventario");
  const [viendoRecetas, setViendoRecetas] = useState(false);
  // const [ajustesVisible, setAjustesVisible] = useState(false); // 🔧 Para uso futuro
  const [cargando, setCargando] = useState(true);

  const [ingredientes, setIngredientes] = useState<Ingrediente[]>([]);
  const [recetas, setRecetas] = useState<ResultadoReceta[]>([]);

  useEffect(() => {
    const cargar = async () => {
      try {
        const [ingStr, recStr] = await Promise.all([
          AsyncStorage.getItem(KEYS.ingredientes),
          AsyncStorage.getItem(KEYS.recetas),
        ]);

        if (ingStr) {
          setIngredientes(JSON.parse(ingStr));
        } else {
          const ejemplos: Ingrediente[] = [
            { id: uid(), nombre: "Harina de trigo", cantidad: 1,  unidad: "kg", precio: 25, precioPorUnidad: 25 },
            { id: uid(), nombre: "Azúcar",          cantidad: 1,  unidad: "kg", precio: 22, precioPorUnidad: 22 },
            { id: uid(), nombre: "Mantequilla",     cantidad: 1,  unidad: "kg", precio: 95, precioPorUnidad: 95 },
            { id: uid(), nombre: "Huevo",           cantidad: 12, unidad: "pz", precio: 48, precioPorUnidad: 4  },
            { id: uid(), nombre: "Leche",           cantidad: 1,  unidad: "L",  precio: 28, precioPorUnidad: 28 },
          ];
          setIngredientes(ejemplos);
          await AsyncStorage.setItem(KEYS.ingredientes, JSON.stringify(ejemplos));
        }

        if (recStr) setRecetas(JSON.parse(recStr));
      } catch (e) {
        console.error("Error cargando datos:", e);
      }
      setCargando(false);
    };
    cargar();
  }, []);

  if (cargando) {
    return (
      <SafeAreaView style={[styles.safe, { justifyContent: "center", alignItems: "center" }]}>
        <Text style={{ fontSize: 48 }}>🎂</Text>
        <Text style={{ fontSize: 16, color: C.textLight, marginTop: 12 }}>Cargando...</Text>
      </SafeAreaView>
    );
  }

  // ── Vista de recetas guardadas ────────────────────────────────────────
  if (viendoRecetas) return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setViendoRecetas(false)} style={styles.backBtn}>
          <Text style={{ fontSize: 18 }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>📋 Recetas guardadas</Text>
      </View>
      <View style={{ flex: 1, backgroundColor: C.cream }}>
        <RecetasGuardadasTab recetas={recetas} setRecetas={setRecetas} />
      </View>
    </SafeAreaView>
  );

  // ── Vista principal ───────────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.white} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={{ fontSize: 24 }}>🎂</Text>
        <View style={{ marginLeft: 10, flex: 1 }}>
          <Text style={styles.headerTitle}>MiPastelería</Text>
          <Text style={styles.headerSub}>{ingredientes.length} ingredientes</Text>
        </View>

        {/* Botón Recetas */}
        <TouchableOpacity onPress={() => setViendoRecetas(true)} style={styles.recetasBtn}>
          <Text style={{ fontSize: 15 }}>📋</Text>
          <Text style={styles.recetasBtnText}>
            Recetas{recetas.length > 0 ? ` (${recetas.length})` : ""}
          </Text>
        </TouchableOpacity>

        {/* ⚙️ Oculto — para uso futuro */}
        {/* <TouchableOpacity onPress={() => setAjustesVisible(true)} style={styles.ajustesBtn}>
          <Text style={{ fontSize: 18 }}>⚙️</Text>
        </TouchableOpacity> */}
      </View>

      {/* Tab bar */}
      <View style={styles.tabBarWrapper}>
        <View style={styles.tabBar}>
          {TABS.map(t => (
            <TouchableOpacity key={t.id} onPress={() => setTab(t.id)}
              style={[styles.tabBtn, tab === t.id && styles.tabBtnActive]}>
              <Text style={{ fontSize: 16 }}>{t.icon}</Text>
              <Text style={[styles.tabLabel, tab === t.id && styles.tabLabelActive]}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Contenido */}
      <View style={{ flex: 1, backgroundColor: C.cream }}>
        {tab === "inventario" && (
          <InventarioTab ingredientes={ingredientes} setIngredientes={setIngredientes} />
        )}
        {tab === "receta" && (
          <RecetaTab
            ingredientes={ingredientes}
            recetas={recetas}
            setRecetas={setRecetas}
          />
        )}
      </View>

      {/* 🔧 Para uso futuro */}
      {/* <AjustesModal
        visible={ajustesVisible}
        onClose={() => setAjustesVisible(false)}
      /> */}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1, backgroundColor: C.white,
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
  },
  header: {
    flexDirection: "row", alignItems: "center", padding: 14,
    backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border,
  },
  headerTitle: { fontWeight: "800", fontSize: 19, color: C.brown },
  headerSub: { fontSize: 11, color: C.textLight },
  backBtn: {
    backgroundColor: C.sand, borderRadius: 10,
    padding: 8, marginRight: 12,
  },
  recetasBtn: {
    flexDirection: "row", alignItems: "center", gap: 6,
    backgroundColor: C.sand, borderRadius: 20,
    paddingVertical: 8, paddingHorizontal: 14,
  },
  recetasBtnText: { fontSize: 13, fontWeight: "700", color: C.brown },
  // ajustesBtn: { backgroundColor: C.sand, borderRadius: 12, padding: 8, marginLeft: 6 }, // 🔧 Para uso futuro
  tabBarWrapper: {
    padding: 12, backgroundColor: C.white,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  tabBar: { flexDirection: "row", backgroundColor: C.sand, borderRadius: 50, padding: 4 },
  tabBtn: {
    flex: 1, flexDirection: "row", alignItems: "center",
    justifyContent: "center", gap: 6, paddingVertical: 10, borderRadius: 50,
  },
  tabBtnActive: {
    backgroundColor: C.white,
    shadowColor: C.brown, shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1, shadowRadius: 4, elevation: 2,
  },
  tabLabel:       { fontSize: 14, fontWeight: "500", color: C.textLight },
  tabLabelActive: { color: C.terracotta, fontWeight: "700" },
});
