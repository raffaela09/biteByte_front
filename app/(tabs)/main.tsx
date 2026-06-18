import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import api from "../../services/api";
import Header from "../components/Header/Index";
import MenuCard from "../components/MenuCard";

type MenuItem = {
  id: number;
  date: string;
  main_course: string;
};

function formatDateBR(dateString: string) {
  if (!dateString) return "";
  const [year, month, day] = dateString.split("-");
  return `${day}/${month}/${year}`;
}

export default function Main() {
  // 2. DECLARAÇÃO DO INSETS (Para saber o tamanho da barra do celular)
  const insets = useSafeAreaInsets();

  const [isAllowed, setIsAllowed] = useState(true);
  const [message, setMessage] = useState("");
  const router = useRouter();

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedOption, setSelectedOption] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [error, setError] = useState("");

  // --- LÓGICA DE HORÁRIO ---
  useEffect(() => {
    const checkTime = () => {
      const now = new Date();
      now.setHours(now.getHours()); // Ajuste conforme seu fuso se necessário

      const currentHour = now.getHours();
      const startHour = 6;
      const endHour = 18;

      const inRange = currentHour >= startHour && currentHour < endHour;

      setIsAllowed(inRange);

      if (!inRange) {
        setMessage("Você só pode marcar ou alterar entre 06:00 e 18:00");
      } else {
        setMessage("");
      }
    };

    checkTime();
    const interval = setInterval(checkTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // Busca o cardápio
  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const response = await api.get("/menu");
        const menuData = Array.isArray(response.data)
          ? response.data
          : [response.data];
        setMenu(menuData);
      } catch (err: any) {
        setError(err.response?.data?.detail || "Erro ao carregar cardápio");
      } finally {
        setMenuLoading(false);
      }
    };
    fetchMenu();
  }, []);

  // Verifica marcação
  useEffect(() => {
    const fetchTomorrowMarking = async () => {
      try {
        const response = await api.get("/marking/today");
        if (response.data.marked && isAllowed) {
          setMessage(
            response.data.message ||
              "Você já definiu uma opção (pode alterar se quiser).",
          );
        }
      } catch (err) {
        console.log("Erro ao verificar marcação:", err);
      }
    };
    fetchTomorrowMarking();
  }, [isAllowed]);

  const handleOption = (option: boolean) => {
    setSelectedOption(option);
    setModalVisible(true);
  };

  const handleConfirm = async () => {
    if (selectedOption === null) return;
    try {
      setLoading(true);
      const now = new Date();
      now.setHours(now.getHours()); // Ajuste fuso envio
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const ano = tomorrow.getFullYear();
      const mes = String(tomorrow.getMonth() + 1).padStart(2, "0");
      const dia = String(tomorrow.getDate()).padStart(2, "0");
      const tomorrowStr = `${ano}-${mes}-${dia}`;

      const response = await api.post("/marking", {
        presence: selectedOption,
        date: tomorrowStr,
      });

      setMessage("Sua escolha foi salva!");
      Toast.show({
        type: "success",
        text1: "Sucesso!",
        text2: response.data.mensagem || "Marcação atualizada!",
      });
      setModalVisible(false);
    } catch (err: any) {
      let msg = err.response?.data?.detail || "Erro ao marcar presença";
      if (typeof msg !== "string") msg = JSON.stringify(msg);
      Toast.show({ type: "error", text1: "Ops!", text2: msg });
      setModalVisible(false);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem("token");
      await AsyncStorage.removeItem("refresh_token");
      router.replace("/");
    } catch (err) {
      console.log("Erro ao sair:", err);
    }
  };

  return (
    <View style={styles.container}>
      <Header title="biteByte" showBackButton={false} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.titleDois}>
          <Text style={styles.title}>Amanhã</Text>
        </View>

        <FlatList
          data={menu}
          scrollEnabled={false}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <View style={styles.dateContainer}>
              <Text style={styles.textDate}>{formatDateBR(item.date)}</Text>
            </View>
          )}
        />

        <View style={styles.boxMenu}>
          {menuLoading ? (
            <ActivityIndicator size="large" color="#1B5E20" />
          ) : error ? (
            <Text style={{ color: "red" }}>{error}</Text>
          ) : (
            <FlatList
              data={menu}
              scrollEnabled={false}
              keyExtractor={(item) => String(item.id)}
              renderItem={({ item }) => (
                <MenuCard
                  mainCourse={item.main_course}
                  isAllowed={isAllowed}
                  onAccept={() => handleOption(true)}
                  onRefuse={() => handleOption(false)}
                />
              )}
            />
          )}
        </View>
        <Text style={styles.msg}>{message}</Text>
      </ScrollView>

      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text>Você tem certeza?</Text>
            <View style={styles.boxBut}>
              <Pressable
                style={[
                  styles.botao,
                  { backgroundColor: "#D9534F", marginTop: 16 },
                ]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.textoBotao}>Voltar</Text>
              </Pressable>
              <Pressable
                style={[
                  styles.botao,
                  { backgroundColor: "#57B2A4", marginTop: 16 },
                ]}
                onPress={handleConfirm}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.textoBotao}>Confirmar</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7FA",
    // Removemos align/justify center para o layout fluir melhor com o Scroll
  },
  scrollContent: {
    alignItems: "center",
    paddingBottom: 100, // Espaço extra pro Footer não cobrir o conteúdo
    paddingTop: 10,
  },

  dateContainer: {
    width: 150,
    backgroundColor: "#b7c9c0",
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    borderColor: "#85c489",
    marginBottom: 30,
  },

  containerTitleMain: {
    flex: 1,
    flexDirection: "row",
    marginTop: 10,
  },

  textDateBox: {
    color: "#1B5E20",
    fontFamily: "Poppins",
    fontSize: 20,
    fontWeight: "700",
  },

  divider: {
    height: 1,
    width: "100%",
    backgroundColor: "#bcbdbe",
    marginVertical: 16,
  },

  iconTitleMain: {
    width: 50,
    height: 50,
    borderRadius: 999,
    backgroundColor: "#EDF7F2",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#D1E6DB",
  },

  titleDois: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  title: {
    fontSize: 24,
    color: "#1B5E20",
    fontFamily: "Poppins_700Bold",
  },

  containerTextDate: {
    width: 100,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
  },

  textDate: {
    color: "#ffff",
    fontFamily: "Poppins",
    fontSize: 20,
    fontWeight: "700",
  },

  subtextDate: {
    color: "#a5a5a5",
    fontSize: 15,
  },

  text: {
    fontSize: 20,
    fontFamily: "Poppins_700Bold",
    color: "#424242",
    marginVertical: 10,
    textAlign: "center",
  },

  item: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },

  boxBnt: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    marginTop: 30,
  },

  accept: {
    width: "35%",
    borderRadius: 3,
    height: 54,
    backgroundColor: "#57B2A4",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
    borderColor: "#0D6B34",
  },

  refuse: {
    width: "35%",
    borderRadius: 3,
    height: 54,
    backgroundColor: "#D9534F",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },

  textBtn: {
    fontFamily: "Poppins_700Bold",
    fontSize: 18,
    color: "#ffff",
  },

  textBtn2: {
    fontFamily: "Poppins_700Bold",
    fontSize: 18,
    color: "#fff",
  },

  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },

  modalContent: {
    backgroundColor: "white",
    padding: 20,
    borderRadius: 12,
    alignItems: "center",
  },

  botao: {
    width: 100,
    padding: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  textoBotao: {
    color: "#fff",
    fontWeight: "bold",
  },

  boxBut: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "70%",
    marginTop: 12,
  },

  boxMenu: {
    width: "98%",
    backgroundColor: "#fff",
    borderRadius: 10,
    marginTop: 30,
    padding: 16,
    shadowColor: "#2c2c2c",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 1,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.03)",
  },

  msg: {
    fontFamily: "Poppins_400Regular",
    fontSize: 15,
    color: "red",
    marginTop: 24,
    margin: 12,
    textAlign: "center",
  },

  image: {
    width: "100%",
    height: 250,
    borderRadius: 10,
  },

  footer: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    // REMOVIDO: height: 70 (agora é dinâmico)
    backgroundColor: "#1B5E20",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",

    paddingTop: 15, // Espaço para os ícones respirarem em cima

    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 99,
  },

  footerButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    // Removemos altura fixa aqui também para ele se adaptar
    marginBottom: 5,
  },

  footerText: {
    color: "#fff",
    fontSize: 12,
    marginTop: 4,
  },
});
