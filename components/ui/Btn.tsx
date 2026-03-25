import { TouchableOpacity, Text, StyleSheet } from "react-native";
import { C } from "../../constants/colors";

type BtnProps = {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "sage" | "ghost" | "danger";
  small?: boolean;
  disabled?: boolean;
  style?: any;
};

export const Btn = ({ label, onPress, variant = "primary", small = false, disabled = false, style = {} }: BtnProps) => {
  const variantStyle: any = {
    primary:   { backgroundColor: C.terracotta },
    secondary: { backgroundColor: C.sand },
    sage:      { backgroundColor: C.sage },
    ghost:     { backgroundColor: "transparent", borderWidth: 1.5, borderColor: C.terracotta },
    danger:    { backgroundColor: "#FBE9E7" },
  };
  const textColor: any = {
    primary: C.white, secondary: C.brown, sage: C.white,
    ghost: C.terracotta, danger: C.error,
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.btn,
        variantStyle[variant],
        small && styles.btnSmall,
        disabled && { opacity: 0.5 },
        style,
      ]}
    >
      <Text style={[styles.btnText, { color: textColor[variant] }, small && { fontSize: 13 }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  btn: {
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 13,
    paddingHorizontal: 28,
  },
  btnSmall: {
    paddingVertical: 8,
    paddingHorizontal: 18,
  },
  btnText: {
    fontWeight: "700",
    fontSize: 15,
  },
});
