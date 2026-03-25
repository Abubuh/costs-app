import { useState } from "react";
import { View, Text, TouchableOpacity, ScrollView, Alert, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Card } from "../ui/Card";
import { Divider } from "../ui/Campo";
import { EmptyState } from "../ui/EmptyState";
import { C } from "../../constants/colors";
import { fmt, formatFecha } from "../../utils/helpers";
import { ResultadoReceta } from "../../types";

const STORAGE_KEY = "@recetas";

type Props = {
  recetas: ResultadoReceta[];
  setRecetas: (fn: any) => void;
};

export default function RecetasGuardadasTab({ recetas, setRecetas }: Props) {
  const [expandida, setExpandida] = useState<string | null>(null);

  const eliminar = (id: string) => {
    Alert.alert("Eliminar receta", "¿Quieres eliminar esta receta del historial?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar", style: "destructive", onPress: async () => {
          const nuevas = recetas.filter(r => r.id !== id);
          setRecetas(() => nuevas);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nuevas));
        }
      }
    ]);
  };

  if (recetas.length === 0) {
    return (
      <EmptyState
        icon="📭"
        title="Sin recetas guardadas"
        sub={"Calcula una receta y presiona\n\"💾 Guardar receta\" para verla aquí"}
      />
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Text style={styles.headerText}>{recetas.length} receta{recetas.length !== 1 ? "s" : ""} guardada{recetas.length !== 1 ? "s" : ""}</Text>

      {recetas.map(r => (
        <Card key={r.id} style={{ marginBottom: 12 }}>
          {/* Cabecera */}
          <TouchableOpacity onPress={() => setExpandida(expandida === r.id ? null : r.id)}>
            <View style={styles.recetaHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.recetaNombre}>{r.nombre || "Sin nombre"}</Text>
                <Text style={styles.recetaFecha}>{formatFecha(r.fecha)} · {r.piezas} piezas</Text>
              </View>
              <View style={{ alignItems: "flex-end", marginRight: 10 }}>
                <Text style={styles.recetaTotalLabel}>por pieza</Text>
                <Text style={styles.recetaTotalValor}>${fmt(r.porPieza)}</Text>
              </View>
              <Text style={{ color: C.textLight, fontSize: 18 }}>{expandida === r.id ? "▲" : "▼"}</Text>
            </View>
          </TouchableOpacity>

          {/* Detalle expandible */}
          {expandida === r.id && (
            <View style={{ marginTop: 12 }}>
              <Divider />

              {/* Resumen de costos */}
              <View style={[styles.row, { marginBottom: 12 }]}>
                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>Total gastado</Text>
                  <Text style={styles.statValue}>${fmt(r.total)}</Text>
                </View>
                <View style={[styles.statBox, { backgroundColor: C.sage + "22" }]}>
                  <Text style={[styles.statLabel, { color: C.sageDark }]}>Por pieza</Text>
                  <Text style={[styles.statValue, { color: C.sageDark }]}>${fmt(r.porPieza)}</Text>
                </View>
              </View>

              {/* Ingredientes */}
              <Text style={styles.subTitle}>Ingredientes usados</Text>
              {r.detalle.map((d, i) => (
                <View key={i} style={[styles.row, { justifyContent: "space-between", marginBottom: 8 }]}>
                  <View>
                    <Text style={{ fontSize: 15, fontWeight: "600", color: C.text }}>{d.nombre}</Text>
                    <Text style={{ fontSize: 13, color: C.textLight }}>{d.cantidad} {d.unidad}</Text>
                  </View>
                  <Text style={{ fontSize: 15, color: C.terracotta, fontWeight: "700" }}>${fmt(d.costo)}</Text>
                </View>
              ))}

              <Divider />

              {/* Precios sugeridos */}
              <Text style={[styles.subTitle, { marginBottom: 8 }]}>💡 Precio de venta sugerido</Text>
              {[1.5, 2, 2.5].map(mult => (
                <View key={mult} style={[styles.row, { justifyContent: "space-between", marginBottom: 6 }]}>
                  <Text style={{ color: C.textLight, fontSize: 13 }}>Ganancia {Math.round((mult - 1) * 100)}%</Text>
                  <Text style={{ fontWeight: "700", color: C.sageDark, fontSize: 15 }}>
                    ${fmt(r.porPieza * mult)} / pieza
                  </Text>
                </View>
              ))}

              <Divider />

              <TouchableOpacity onPress={() => eliminar(r.id)} style={styles.btnEliminar}>
                <Text style={styles.btnEliminarText}>🗑 Eliminar receta</Text>
              </TouchableOpacity>
            </View>
          )}
        </Card>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  headerText: { fontSize: 14, color: C.textLight, fontWeight: "600", marginBottom: 14 },
  recetaHeader: { flexDirection: "row", alignItems: "center" },
  recetaNombre: { fontWeight: "700", fontSize: 16, color: C.brown },
  recetaFecha: { fontSize: 13, color: C.textLight, marginTop: 2 },
  recetaTotalLabel: { fontSize: 12, color: C.textLight },
  recetaTotalValor: { fontWeight: "800", color: C.terracotta, fontSize: 18 },
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  statBox: { flex: 1, backgroundColor: C.terracotta + "22", borderRadius: 12, padding: 12, alignItems: "center" },
  statLabel: { fontSize: 12, color: C.terracotta, fontWeight: "600", textTransform: "uppercase" },
  statValue: { fontSize: 18, fontWeight: "800", color: C.terracotta, marginTop: 2 },
  subTitle: { fontWeight: "700", fontSize: 15, color: C.brown, marginBottom: 10 },
  btnEliminar: { alignItems: "center", padding: 10 },
  btnEliminarText: { color: C.error, fontSize: 14, fontWeight: "600" },
  sageDark: { color: C.sageDark },
});
