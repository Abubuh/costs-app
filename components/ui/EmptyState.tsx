import { View, Text } from "react-native";
import { C } from "../../constants/colors";

type EmptyStateProps = {
  icon: string;
  title: string;
  sub: string;
};

export const EmptyState = ({ icon, title, sub }: EmptyStateProps) => (
  <View style={{ alignItems: "center", padding: 40 }}>
    <Text style={{ fontSize: 48, marginBottom: 12 }}>{icon}</Text>
    <Text style={{ fontWeight: "700", fontSize: 18, color: C.brownLight }}>{title}</Text>
    <Text style={{ color: C.textLight, fontSize: 14, marginTop: 6, textAlign: "center" }}>{sub}</Text>
  </View>
);
