import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import styles from "./styles";

interface HeaderProps {
  title: string;
  showBackButton?: boolean; // Diz se a seta aparece ou não
  backRoute?: string; // Rota de volta opcional
}

export default function Header({
  title,
  showBackButton = true,
  backRoute,
}: HeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (backRoute) {
      router.push(backRoute as any);
    } else {
      router.back();
    }
  };

  return (
    <View style={styles.header}>
      {/* LADO ESQUERDO: Botão de voltar OU espaço invisível */}
      {showBackButton ? (
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <MaterialCommunityIcons name="arrow-left" size={28} color="#ffff" />
        </TouchableOpacity>
      ) : (
        <View style={styles.placeholder} />
      )}

      {/* CENTRO: O seu título (biteByte ou Histórico) */}
      <Text style={styles.titleHeader}>{title}</Text>

      {/* LADO DIREITO: Espaço invisível para equilibrar o flexbox */}
      <View style={styles.placeholder} />
    </View>
  );
}
