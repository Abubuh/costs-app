import { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  Alert, StyleSheet, Modal, FlatList,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Card } from "../ui/Card";
import { Btn } from "../ui/Btn";
import { Campo, Divider } from "../ui/Campo";
import { EmptyState } from "../ui/EmptyState";
import { C } from "../../constants/colors";
import { fmt, uid, calcularCosto, unidadesCompatibles, formatFecha } from "../../utils/helpers";
import { Ingrediente, LineaReceta, ResultadoReceta } from "../../types";

const STORAGE_KEY = "@recetas";

type Props = {
  ingredientes: Ingrediente[];
  recetas: ResultadoReceta[];
  setRecetas: (fn: any) => void;
};

export default function RecetaTab({ ingredientes, recetas, setRecetas }: Props) {
  const [nombre, setNombre] = useState("");
  const [piezas, setPiezas] = useState("");
  const [lineas, setLineas] = useState<LineaReceta[]>([]);
  const [resultado, setResultado] = useState<ResultadoReceta | null>(null);

  const [modalVisible, setModalVisible] = useState(false);
  const [lineaActiva, setLineaActiva] = useState<string | null>(null);

  const agregarLinea = () =>
    setLineas(p => [...p, { id: uid(), ingredienteId: "", cantidad: "", unidad: "" }]);

  const actualizarLinea = (id: string, campo: string, val: string) =>
    setLineas(p => p.map(l => l.id === id ? { ...l, [campo]: val } : l));

  const eliminarLinea = (id: string) =>
    setLineas(p => p.filter(l => l.id !== id));

  const abrirModal = (lineaId: string) => {
    setLineaActiva(lineaId);
    setModalVisible(true);
  };

  const seleccionarIngrediente = (ing: Ingrediente) => {
    if (lineaActiva) {
      setLineas(p => p.map(l => l.id === lineaActiva
        ? { ...l, ingredienteId: ing.id, unidad: ing.unidad }
        : l
      ));
    }
    setModalVisible(false);
    setLineaActiva(null);
  };

  const calcular = () => {
    let total = 0;
    const detalle: ResultadoReceta["detalle"] = [];

    for (const l of lineas) {
      const ing = ingredientes.find(i => i.id === l.ingredienteId);
      if (!ing || !l.cantidad) continue;

      const costo = calcularCosto(
        parseFloat(l.cantidad),
        l.unidad || ing.unidad,
        ing.precioPorUnidad,
        ing.unidad
      );

      if (costo === null) {
        Alert.alert(
          "No se puede convertir",
          `No puedo convertir ${l.unidad} a ${ing.unidad} para "${ing.nombre}". Usa la misma unidad con la que compraste o una compatible (ej: kg ↔ g, L ↔ ml).`
        );
        return;
      }

      total += costo;
      detalle.push({
        nombre: ing.nombre,
        cantidad: l.cantidad,
        unidad: l.unidad || ing.unidad,
        costoUnitario: ing.precioPorUnidad,
        costo,
      });
    }

    if (detalle.length === 0) {
      Alert.alert("Sin ingredientes", "Agrega al menos un ingrediente con cantidad");
      return;
    }

    const pzNum = parseFloat(piezas) || 1;
    setResultado({
      id: uid(),
      nombre,
      total,
      porPieza: total / pzNum,
      piezas: pzNum,
      fecha: new Date().toISOString(),
      detalle,
    });
  };

  const guardarResultado = async () => {
    if (!resultado) return;
    const nuevas = [resultado, ...recetas];
    setRecetas(() => nuevas);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nuevas));
    Alert.alert("✅ Guardado", "La receta fue guardada en tu historial");
  };

  const resetear = () => {
    setResultado(null); setNombre(""); setPiezas(""); setLineas([]);
  };

  if (ingredientes.length === 0) {
    return <EmptyState icon="🧁" title="Primero agrega ingredientes" sub="Ve a la sección de Inventario para comenzar" />;
  }

  // ── Resultado ─────────────────────────────────────────────────────────
  if (resultado) return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <View style={{ alignItems: "center", marginBottom: 16 }}>
        <Text style={{ fontSize: 52 }}>🎂</Text>
        <Text style={[styles.sectionTitle, { fontSize: 22, marginTop: 8 }]}>
          {resultado.nombre || "Tu receta"}
        </Text>
      </View>

      <View style={[styles.row, { marginBottom: 16 }]}>
        <Card style={{ flex: 1, backgroundColor: C.terracotta, borderColor: C.terracotta, alignItems: "center" }}>
          <Text style={styles.cardStatLabel}>Costo total</Text>
          <Text style={styles.cardStatValue}>${fmt(resultado.total)}</Text>
        </Card>
        <Card style={{ flex: 1, backgroundColor: C.sage, borderColor: C.sage, alignItems: "center" }}>
          <Text style={styles.cardStatLabel}>Por pieza</Text>
          <Text style={styles.cardStatValue}>${fmt(resultado.porPieza)}</Text>
        </Card>
      </View>

      <Card style={{ marginBottom: 16 }}>
        <View style={[styles.row, { justifyContent: "space-between", marginBottom: 12 }]}>
          <Text style={styles.sectionTitle}>Desglose</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{resultado.piezas} piezas</Text>
          </View>
        </View>
        {resultado.detalle.map((d, i) => (
          <View key={i}>
            {i > 0 && <Divider />}
            <View style={[styles.row, { justifyContent: "space-between" }]}>
              <View>
                <Text style={{ fontWeight: "600", fontSize: 15, color: C.text }}>{d.nombre}</Text>
                <Text style={{ fontSize: 13, color: C.textLight }}>{d.cantidad} {d.unidad}</Text>
              </View>
              <Text style={{ fontWeight: "700", color: C.terracotta, fontSize: 15 }}>${fmt(d.costo)}</Text>
            </View>
          </View>
        ))}
        <Divider />
        <View style={[styles.row, { justifyContent: "space-between" }]}>
          <Text style={{ fontWeight: "700", fontSize: 16, color: C.text }}>TOTAL</Text>
          <Text style={{ fontWeight: "800", fontSize: 19, color: C.terracotta }}>${fmt(resultado.total)}</Text>
        </View>
      </Card>

      <Card style={{ backgroundColor: C.sand, marginBottom: 16 }}>
        <Text style={[styles.sectionTitle, { marginBottom: 10 }]}>💡 Precio de venta sugerido</Text>
        {[1.5, 2, 2.5].map(mult => (
          <View key={mult} style={[styles.row, { justifyContent: "space-between", marginBottom: 6 }]}>
            <Text style={{ color: C.textLight, fontSize: 14 }}>Ganancia {Math.round((mult - 1) * 100)}%</Text>
            <Text style={{ fontWeight: "700", color: C.sageDark, fontSize: 16 }}>
              ${fmt(resultado.porPieza * mult)} / pieza
            </Text>
          </View>
        ))}
      </Card>

      <View style={{ gap: 10 }}>
        <Btn label="💾 Guardar receta" variant="sage" onPress={guardarResultado} />
        <Btn label="↩ Nueva receta" variant="ghost" onPress={resetear} />
      </View>
    </ScrollView>
  );

  // ── Formulario ────────────────────────────────────────────────────────
  return (
    <>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={{ marginBottom: 16 }}>
          <Text style={[styles.sectionTitle, { marginBottom: 14 }]}>📋 Datos del lote</Text>
          <Campo label="Nombre de la receta" value={nombre} onChange={setNombre} placeholder="Ej: Cupcakes de vainilla" />
          <Campo label="¿Cuántas piezas salen?" value={piezas} onChange={setPiezas} placeholder="12" keyboardType="number-pad" unit="pz" />
        </Card>

        <Card>
          <View style={[styles.row, { justifyContent: "space-between", marginBottom: 14 }]}>
            <Text style={styles.sectionTitle}>🧂 Ingredientes usados</Text>
            <Btn label="+ Agregar" variant="secondary" small onPress={agregarLinea} />
          </View>

          {lineas.length === 0 && (
            <Text style={{ color: C.textLight, fontSize: 14, textAlign: "center", paddingVertical: 16 }}>
              Toca "+ Agregar" para añadir ingredientes
            </Text>
          )}

          {lineas.map(l => {
            const ing = ingredientes.find(i => i.id === l.ingredienteId);
            const unidades = ing ? unidadesCompatibles(ing.unidad) : [];
            const mostrarSelector = unidades.length > 1;

            return (
              <View key={l.id} style={{ marginBottom: 12 }}>
                <Text style={styles.label}>Ingrediente</Text>
                <TouchableOpacity onPress={() => abrirModal(l.id)} style={styles.selectorBtn}>
                  <Text style={{ fontSize: 15, color: ing ? C.text : C.textLight, flex: 1 }}>
                    {ing ? ing.nombre : "Toca para seleccionar..."}
                  </Text>
                  <Text style={{ color: C.textLight }}>▼</Text>
                </TouchableOpacity>

                <View style={[styles.row, { marginTop: 10 }]}>
                  <TextInput
                    value={l.cantidad}
                    onChangeText={v => actualizarLinea(l.id, "cantidad", v)}
                    placeholder="Cantidad"
                    keyboardType="decimal-pad"
                    placeholderTextColor={C.textLight}
                    style={[styles.input, { flex: 1 }]}
                  />

                  {/* Selector de unidad — siempre visible si hay compatibles */}
                  {mostrarSelector ? (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ maxWidth: 130 }}>
                      <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
                        {unidades.map(u => (
                          <TouchableOpacity key={u} onPress={() => actualizarLinea(l.id, "unidad", u)}
                            style={[styles.chip, l.unidad === u && styles.chipActive]}>
                            <Text style={{ fontSize: 13, fontWeight: "600", color: l.unidad === u ? C.white : C.textLight }}>{u}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    </ScrollView>
                  ) : (
                    <View style={styles.unitLabel}>
                      <Text style={{ fontSize: 14, color: C.textLight, fontWeight: "600" }}>
                        {l.unidad || ing?.unidad || ""}
                      </Text>
                    </View>
                  )}

                  <TouchableOpacity onPress={() => eliminarLinea(l.id)} style={[styles.iconBtn, { backgroundColor: "#FBE9E7" }]}>
                    <Text style={{ fontSize: 16 }}>🗑</Text>
                  </TouchableOpacity>
                </View>

                {ing && l.cantidad ? (() => {
                  const costo = calcularCosto(
                    parseFloat(l.cantidad),
                    l.unidad || ing.unidad,
                    ing.precioPorUnidad,
                    ing.unidad
                  );
                  return costo !== null ? (
                    <View style={styles.infoBox}>
                      <Text style={{ fontSize: 14, color: C.textLight }}>
                        Costo estimado:{" "}
                        <Text style={{ color: C.terracotta, fontWeight: "700" }}>${fmt(costo)}</Text>
                      </Text>
                    </View>
                  ) : (
                    <View style={[styles.infoBox, { backgroundColor: "#FBE9E7" }]}>
                      <Text style={{ fontSize: 13, color: C.error }}>
                        ⚠️ No puedo convertir {l.unidad} a {ing.unidad} automáticamente
                      </Text>
                    </View>
                  );
                })() : null}

                <Divider />
              </View>
            );
          })}

          {lineas.length > 0 && (
            <Btn label="🧮 Calcular costos" variant="sage" onPress={calcular} style={{ marginTop: 8 }} />
          )}
        </Card>
      </ScrollView>

      {/* Modal selector */}
      <Modal visible={modalVisible} transparent animationType="slide" onRequestClose={() => setModalVisible(false)}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setModalVisible(false)}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={[styles.sectionTitle, { marginBottom: 16 }]}>Selecciona un ingrediente</Text>
            <FlatList
              data={ingredientes}
              keyExtractor={i => i.id}
              renderItem={({ item }) => (
                <TouchableOpacity onPress={() => seleccionarIngrediente(item)} style={styles.modalItem}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.ingredienteName}>{item.nombre}</Text>
                    <Text style={styles.ingredienteDetalle}>${fmt(item.precioPorUnidad)} por {item.unidad}</Text>
                  </View>
                  <Text style={{ color: C.terracotta, fontWeight: "700", fontSize: 15 }}>Elegir</Text>
                </TouchableOpacity>
              )}
              ItemSeparatorComponent={() => <Divider />}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10 },
  sectionTitle: { fontWeight: "700", fontSize: 17, color: C.brown },
  label: { fontSize: 13, fontWeight: "700", color: C.textLight, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6 },
  input: { backgroundColor: C.cream, borderWidth: 1.5, borderColor: C.border, borderRadius: 12, padding: 12, fontSize: 16, color: C.text },
  infoBox: { backgroundColor: C.sand, borderRadius: 10, padding: 10, marginTop: 6 },
  iconBtn: { backgroundColor: C.sand, borderRadius: 10, padding: 9 },
  chip: { paddingHorizontal: 10, paddingVertical: 7, borderRadius: 50, backgroundColor: C.sand },
  chipActive: { backgroundColor: C.terracotta },
  unitLabel: { backgroundColor: C.sand, borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12 },
  cardStatLabel: { fontSize: 12, color: "rgba(255,255,255,0.8)", fontWeight: "700", textTransform: "uppercase" },
  cardStatValue: { fontSize: 26, fontWeight: "800", color: C.white, marginTop: 4 },
  badge: { backgroundColor: C.terracotta + "22", borderRadius: 50, paddingHorizontal: 10, paddingVertical: 3 },
  badgeText: { fontSize: 13, fontWeight: "700", color: C.terracotta },
  ingredienteName: { fontWeight: "700", fontSize: 16, color: C.brown },
  ingredienteDetalle: { fontSize: 13, color: C.textLight, marginTop: 2 },
  selectorBtn: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: C.cream, borderWidth: 1.5, borderColor: C.border,
    borderRadius: 12, padding: 13, gap: 8,
  },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  modalSheet: {
    backgroundColor: C.white, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 20, paddingBottom: 40, maxHeight: "75%",
  },
  modalHandle: { width: 40, height: 4, backgroundColor: C.border, borderRadius: 4, alignSelf: "center", marginBottom: 16 },
  modalItem: { flexDirection: "row", alignItems: "center", paddingVertical: 14, gap: 12 },
  sageDark: { color: C.sageDark },
});
