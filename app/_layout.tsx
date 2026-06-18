import {
  Poppins_400Regular,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFonts } from "expo-font";
import * as Notifications from "expo-notifications";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import Toast from "react-native-toast-message";
import api, { markingToday } from "../services/api";

// Configuração de como a notificação aparece quando o app está ABERTO
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function Layout() {
  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_700Bold,
  });

  const [isReady, setIsReady] = useState(false);

  // Hora do Lembrete (12:00)
  const DAILY_HOUR = 12;
  const DAILY_MINUTE = 0;

  useEffect(() => {
    async function prepareApp() {
      try {
        // 1. Recupera Token
        const token = await AsyncStorage.getItem("token");

        if (token) {
          api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

          // 2. Permissão de Notificação
          const { status } = await Notifications.requestPermissionsAsync();

          if (status === "granted") {
            // 3. Cancela agendamentos anteriores
            await Notifications.cancelAllScheduledNotificationsAsync();

            // 4. Verifica se marcou hoje
            let marked = false;
            try {
              const response = await markingToday();
              marked = response.marked;
            } catch (err) {
              console.log("Erro ao checar marcação, agendando por precaução.");
            }

            if (!marked) {
              // 5. Agenda Notificação
              await Notifications.scheduleNotificationAsync({
                content: {
                  title: "biteByte 🍪",
                  body: "Não esqueça de marcar sua presença!",
                  sound: true,
                  priority: Notifications.AndroidNotificationPriority.HIGH,
                },
                // --- AQUI ESTA A CORREÇÃO "MARRETA" ---
                // Usamos 'as any' para o TypeScript parar de reclamar do tipo.
                trigger: {
                  hour: DAILY_HOUR,
                  minute: DAILY_MINUTE,
                  repeats: true,
                } as any,
              });

              console.log("lembrete diário agendado para 12:00");
            } else {
              console.log("usuário já marcou hoje. Sem notificação.");
            }
          }
        }
      } catch (e) {
        console.warn(e);
      } finally {
        setIsReady(true);
      }
    }

    prepareApp();
  }, []);

  if (!fontsLoaded || !isReady) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#1B5E20",
        }}
      >
        <ActivityIndicator size="large" color="#FFA000" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#1B5E20" }}>
      <StatusBar style="light" translucent backgroundColor="transparent" />

      {/* O Stack principal gerencia o fluxo global */}
      <Stack screenOptions={{ headerShown: false }}>
        {/* Tela de login (fica fora das abas) */}
        <Stack.Screen name="login" />

        {/* O grupo de abas (quando o usuário estiver logado) */}
        <Stack.Screen name="(tabs)" />
      </Stack>

      <Toast />
    </View>
  );
}
