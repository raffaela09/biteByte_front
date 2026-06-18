import { MaterialCommunityIcons } from "@expo/vector-icons"; // Import corrigido!
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Tabs, useRouter } from "expo-router";
import React, { useState } from "react"; // Adicionamos o useState e o React
import api from "../../services/api";
import CustomAlert from "../components/CustomAlert"; // Import do nosso modal de confirmação

export default function TabsLayout() {
  const router = useRouter();

  // 1. Criamos o estado para controlar o modal de saída
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  async function handleLogout() {
    try {
      await AsyncStorage.removeItem("token");
      delete api.defaults.headers.common["Authorization"];

      setShowLogoutModal(false);
      router.replace("/");
    } catch (error) {
      console.log("Erro ao sair", error);
    }
  }

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: "#FFA000",
          tabBarInactiveTintColor: "#A5D6A7",
          tabBarStyle: {
            backgroundColor: "#1B5E20",
            borderTopWidth: 0,
            elevation: 0,
          },
        }}
      >
        <Tabs.Screen
          name="history"
          options={{
            title: "Histórico",
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons
                name="clipboard-text-clock"
                size={size}
                color={color}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="main"
          options={{
            title: "Início",
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons name="home" size={size} color={color} />
            ),
          }}
        />

        <Tabs.Screen
          name="logout"
          options={{
            title: "Sair",
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons name="logout" size={size} color={color} />
            ),
          }}
          listeners={{
            tabPress: (e) => {
              // Impede a aba de abrir e muda o estado para mostrar o NOSSO modal
              e.preventDefault();
              setShowLogoutModal(true);
            },
          }}
        />
      </Tabs>

      <CustomAlert
        visible={showLogoutModal}
        title="Sair da conta"
        message="Você tem certeza que deseja sair da sua conta?"
        cancelText="Cancelar"
        confirmText="Sair"
        isDestructive={true} // Deixa o botão vermelho!
        onCancel={() => setShowLogoutModal(false)}
        onConfirm={handleLogout}
      />
    </>
  );
}
