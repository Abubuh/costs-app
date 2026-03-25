import { useState, useRef, useEffect } from "react";
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, Alert, StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Card } from "../ui/Card";
import { Btn } from "../ui/Btn";
import { Campo, Divider } from "../ui/Campo";
import { EmptyState } from "../ui/EmptyState";
import { C } from "../../constants/colors";
import { fmt, uid, UNITS } from "../../utils/helpers";
import { Ingrediente } from "../../types";

const STORAGE_KEY = "@ingredientes";

type Props = {
  ingredientes: Ingrediente[];
  setIngredientes: (fn: any) => void;
};

export default function InventarioTab({ ingredientes, setIngredientes }: Props) {
  const [form, setForm] = useState({ nombre: "", cantidad: "", unidad: "kg", precio: "" });
  const [editId, setEditId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const scrollRef = useRef<ScrollView>(null);

  const filtered = ingredientes.filter(i =>
    i.nombre.toLowerCase().includes(search.toLowerCase())
  );

  const resetForm = () => {
    setForm({ nombre: "", cantidad: "", unidad: "kg", precio: "" });
    setEditId(null);
  };

  const scrollToTop = () => {
    setTimeout(() => scrollRef.current?.scrollTo({ y: 0, animated: true }), 50);
  };

  const abrirNuevo = () => {
    resetForm();
    setShowForm(true);
    scrollToTop();
  };

  const guardar = async () => {
    if (!form.nombre || !form.cantidad || !form.precio) {
      Alert.alert("Faltan datos", "Por favor llena todos los campos");
      return;
    }
    const item: Ingrediente = {
      id: editId || uid(),
      nombre: form.nombre.trim(),
      cantidad: parseFloat(form.cantidad),
      unidad: form.unidad,
      precio: parseFloat(form.precio),
      precioPorUnidad: parseFloat(form.precio) / parseFloat(form.cantidad),
    };

    let nuevos: Ingrediente[];
    if (editId) {
      nuevos = ingredientes.map(i => i.id === editId ? item : i);
    } else {
      nuevos = [item, ...ingredientes];
    }

    setIngredientes(() => nuevos);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nuevos));
    resetForm();
    setShowForm(false);
  };

  const editar = (i: Ingrediente) => {
    setForm({ nombre: i.nombre, cantidad: String(i.cantidad), unidad: i.unidad, precio: String(i.precio) });
    setEditId(i.id);
    setShowForm(true);
    scrollToTop();
  };

  const eliminar = (id: string) => {
    Alert.alert("Eliminar", "¿Segura que quieres eliminar este ingrediente?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar", style: "destructive", onPress: async () => {
          const nuevos = ingredientes.filter(i => i.id !== id);
          setIngredientes(() => nuevos);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nuevos));
        }
      },
    ]);
  };

  return (
    <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>

      {/* Buscador + botón nuevo ARRIBA */}
      <View style={styles.row}>
        <TextInput
          value={search} onChangeText={setSearch}
          placeholder="🔍  Buscar ingrediente..."
          placeholderTextColor={C.textLight}
          style={styles.searchInput}
        />
        <Btn
          label={showForm ? "✕ Cerrar" : "+ Nuevo"}
          onPress={showForm ? () => { resetForm(); setShowForm(false); } : abrirNuevo}
          small variant={showForm ? "secondary" : "primary"}
        />
      </View>

      {/* Formulario */}
      {showForm && (
        <Card style={{ marginBottom: 16 }}>
          <Text style={styles.sectionTitle}>
            {editId ? "✏️  Editar ingrediente" : "➕  Nuevo ingrediente"}
          </Text>
          <Campo label="Nombre" value={form.nombre} onChange={(v: string) => setForm(p => ({ ...p, nombre: v }))} placeholder="Ej: Harina de trigo" />

          <View style={[styles.row, { marginBottom: 0 }]}>
            <View style={{ flex: 1 }}>
              <Campo label="Cantidad" value={form.cantidad} onChange={(v: string) => setForm(p => ({ ...p, cantidad: v }))} placeholder="1" keyboardType="decimal-pad" />
            </View>
            <View style={{ width: 130 }}>
              <Text style={styles.label}>Unidad</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                <View style={{ flexDirection: "row", gap: 6 }}>
                  {UNITS.map(u => (
                    <TouchableOpacity key={u} onPress={() => setForm(p => ({ ...p, unidad: u }))}
                      style={[styles.chip, form.unidad === u && styles.chipActive]}>
                      <Text style={{ fontSize: 14, fontWeight: "600", color: form.unidad === u ? C.white : C.textLight }}>{u}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </View>
          </View>

          <Campo label="Precio total pagado ($)" value={form.precio} onChange={(v: string) => setForm(p => ({ ...p, precio: v }))} placeholder="0.00" keyboardType="decimal-pad" unit="$" />

          {form.cantidad && form.precio && (
            <View style={styles.infoBox}>
              <Text style={{ fontSize: 14, color: C.textLight }}>
                💰 Precio por {form.unidad}:{" "}
                <Text style={{ color: C.terracotta, fontWeight: "700" }}>
                  ${fmt(parseFloat(form.precio) / parseFloat(form.cantidad))}
                </Text>
              </Text>
            </View>
          )}

          <View style={[styles.row, { justifyContent: "flex-end", marginTop: 8 }]}>
            <Btn label="Cancelar" variant="secondary" small onPress={() => { resetForm(); setShowForm(false); }} />
            <Btn label="💾 Guardar" small onPress={guardar} style={{ marginLeft: 10 }} />
          </View>
        </Card>
      )}

      {filtered.length === 0 && !showForm && (
        <EmptyState icon="🧂" title="Sin ingredientes aún" sub="Agrega tus ingredientes para empezar" />
      )}

      {filtered.map(i => (
        <Card key={i.id} style={{ marginBottom: 10, padding: 16 }}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.ingredienteName}>{i.nombre}</Text>
              <Text style={styles.ingredienteDetalle}>{i.cantidad} {i.unidad} · ${fmt(i.precio)} total</Text>
            </View>
            <View style={{ alignItems: "flex-end", marginRight: 10 }}>
              <Text style={{ fontSize: 13, color: C.textLight }}>por {i.unidad}</Text>
              <Text style={styles.precio}>${fmt(i.precioPorUnidad)}</Text>
            </View>
            <TouchableOpacity onPress={() => editar(i)} style={styles.iconBtn}>
              <Text style={{ fontSize: 16 }}>✏️</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => eliminar(i.id)} style={[styles.iconBtn, { backgroundColor: "#FBE9E7", marginLeft: 6 }]}>
              <Text style={{ fontSize: 16 }}>🗑</Text>
            </TouchableOpacity>
          </View>
        </Card>
      ))}

      {!showForm && filtered.length > 0 && (
        <View style={{ marginTop: 8 }}>
          <Btn label="+ Agregar ingrediente" onPress={abrirNuevo} variant="ghost" />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 16 },
  searchInput: {
    flex: 1, backgroundColor: C.cream, borderWidth: 1.5, borderColor: C.border,
    borderRadius: 12, padding: 12, fontSize: 16, color: C.text,
  },
  sectionTitle: { fontWeight: "700", fontSize: 17, color: C.brown, marginBottom: 14 },
  label: { fontSize: 13, fontWeight: "700", color: C.textLight, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 5 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 50, backgroundColor: C.sand },
  chipActive: { backgroundColor: C.terracotta },
  infoBox: { backgroundColor: C.sand, borderRadius: 10, padding: 12, marginTop: 4 },
  iconBtn: { backgroundColor: C.sand, borderRadius: 10, padding: 9 },
  ingredienteName: { fontWeight: "700", fontSize: 16, color: C.brown },
  ingredienteDetalle: { fontSize: 13, color: C.textLight, marginTop: 3 },
  precio: { fontWeight: "700", color: C.terracotta, fontSize: 17 },
});
