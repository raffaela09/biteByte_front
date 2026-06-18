import { MaterialCommunityIcons } from "@expo/vector-icons";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import styles from "./style";

// Definindo as Props que o Card precisa para funcionar
interface MenuCardProps {
  mainCourse: string;
  isAllowed: boolean;
  onAccept: () => void;
  onRefuse: () => void;
}

export default function MenuCard({
  mainCourse,
  isAllowed,
  onAccept,
  onRefuse,
}: MenuCardProps) {
  // Verifica se existe cardápio para habilitar os botões
  const disabledButtons =
    mainCourse === "Sem cardápio cadastrado" || !isAllowed;

  return (
    <View style={styles.boxMenu}>
      <View style={{ alignItems: "center", marginBottom: 20 }}>
        {/* Ícone Redondo */}
        <View style={styles.iconTitleMain}>
          <MaterialCommunityIcons
            name="food-fork-drink"
            size={30}
            color="#108942"
          />
        </View>

        {/* Textos Planejado */}
        <View style={styles.containerTextDate}>
          <Text style={styles.textDateBox}>Lanche</Text>
          <Text style={styles.subtextDate}>Planejado</Text>
        </View>

        {/* Prato Principal */}
        <Text style={styles.text}>{mainCourse}</Text>

        <View style={styles.divider} />

        {/* Botões */}
        <View style={styles.boxBnt}>
          <TouchableOpacity
            style={[
              styles.refuse,
              disabledButtons ? { backgroundColor: "#ccc" } : null, // <-- CORREÇÃO AQUI!
            ]}
            onPress={onRefuse}
            disabled={disabledButtons}
          >
            <Text style={styles.textBtn}>Recusar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.accept,
              disabledButtons ? { backgroundColor: "#ccc" } : null, // <-- CORREÇÃO AQUI!
            ]}
            onPress={onAccept}
            disabled={disabledButtons}
          >
            <Text style={styles.textBtn2}>Aceitar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

// Estilos
