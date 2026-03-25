import { View, Text, TextInput, StyleSheet } from "react-native";
import { C } from "../../constants/colors";

type CampoProps = {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  keyboardType?: any;
  unit?: string;
};

export const Campo = ({ label, value, onChange, placeholder = "", keyboardType = "default", unit = "" }: CampoProps) => (
  <View style={{ marginBottom: 12 }}>
    {label && <Text style={styles.label}>{label}</Text>}
    <View>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        keyboardType={keyboardType}
        placeholderTextColor={C.textLight}
        style={[styles.input, unit ? { paddingRight: 40 } : {}]}
      />
      {unit ? <Text style={styles.unit}>{unit}</Text> : null}
    </View>
  </View>
);

export const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: C.textLight,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 5,
  },
  input: {
    backgroundColor: C.cream,
    borderWidth: 1.5,
    borderColor: C.border,
    borderRadius: 12,
    padding: 11,
    fontSize: 15,
    color: C.text,
  },
  unit: {
    position: "absolute",
    right: 12,
    top: 12,
    fontSize: 13,
    color: C.textLight,
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: C.border,
    marginVertical: 12,
  },
});
