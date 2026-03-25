import { useState } from "react";
import { View, Text, Modal, TouchableOpacity, Switch, StyleSheet, ScrollView } from "react-native";
import { C } from "../../constants/colors";

type Props = {
  visible: boolean;
  onClose: () => void;
  modoPreciso: boolean;
  onToggleModoPreciso: (val: boolean) => void;
};

export default function AjustesModal({ visible, onClose, modoPreciso, onToggleModoPreciso }: Props) {
  const [mostrarInfo, setMostrarInfo] = useState(false);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onClose}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <Text style={styles.title}>⚙️ Ajustes</Text>

          {/* Modo Preciso */}
          <View style={styles.opcionCard}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <View style={styles.rowTitle}>
                <Text style={styles.opcionNombre}>Modo Preciso</Text>
                <TouchableOpacity onPress={() => setMostrarInfo(s => !s)} style={styles.infoBtn}>
                  <Text style={styles.infoBtnText}>?</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.opcionSub}>
                {modoPreciso ? "✅ Activado" : "⭕ Desactivado"}
              </Text>
            </View>
            <Switch
              value={modoPreciso}
              onValueChange={onToggleModoPreciso}
              trackColor={{ false: C.border, true: C.sage }}
              thumbColor={modoPreciso ? C.white : C.white}
            />
          </View>

          {/* Info expandible */}
          {mostrarInfo && (
            <View style={styles.infoBox}>
              <Text style={styles.infoTexto}>
                <Text style={{ fontWeight: "700" }}>¿Qué es el Modo Preciso?{"\n"}</Text>
                Te permite indicar cuánto usaste de un ingrediente con una medida diferente a la que compraste.{"\n\n"}
                Por ejemplo: compraste <Text style={{ fontWeight: "700" }}>1 kg de harina</Text> pero en tu receta usaste <Text style={{ fontWeight: "700" }}>250 g</Text>. La app calcula el costo exacto automáticamente.{"\n\n"}
                Funciona para: <Text style={{ fontWeight: "700" }}>kg ↔ g</Text> y <Text style={{ fontWeight: "700" }}>L ↔ ml</Text>.{"\n\n"}
                Si no necesitas esa exactitud, puedes dejarlo desactivado y todo funciona igual que siempre. 🙂
              </Text>
            </View>
          )}

          <TouchableOpacity style={styles.cerrarBtn} onPress={onClose}>
            <Text style={styles.cerrarTexto}>Cerrar</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" },
  sheet: {
    backgroundColor: C.white, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 20, paddingBottom: 40,
  },
  handle: { width: 40, height: 4, backgroundColor: C.border, borderRadius: 4, alignSelf: "center", marginBottom: 20 },
  title: { fontWeight: "800", fontSize: 20, color: C.brown, marginBottom: 20 },
  opcionCard: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: C.cream, borderRadius: 16,
    padding: 16, borderWidth: 1.5, borderColor: C.border, marginBottom: 12,
  },
  rowTitle: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 4 },
  opcionNombre: { fontWeight: "700", fontSize: 16, color: C.brown },
  opcionSub: { fontSize: 13, color: C.textLight },
  infoBtn: {
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: C.sand, alignItems: "center", justifyContent: "center",
  },
  infoBtnText: { fontSize: 12, fontWeight: "700", color: C.brownLight },
  infoBox: {
    backgroundColor: C.sand, borderRadius: 14, padding: 16, marginBottom: 12,
  },
  infoTexto: { fontSize: 14, color: C.text, lineHeight: 22 },
  cerrarBtn: {
    backgroundColor: C.sand, borderRadius: 50, padding: 14, alignItems: "center", marginTop: 8,
  },
  cerrarTexto: { fontWeight: "700", fontSize: 15, color: C.brown },
});
