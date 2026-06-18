import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
    ActivityIndicator,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import api from "../../services/api";
import Header from "../components/Header/Index";

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [itemAmanha, setItemAmanha] = useState<any>(null);
  const router = useRouter();

  // Função que busca os dados
  const fetchHistory = async () => {
    try {
      const timestamp = new Date().getTime();
      const response = await api.get(`/history_marking/?t=${timestamp}`);

      const dadosTodos = response.data;

      const agora = new Date();
      agora.setHours(agora.getHours());

      // Filtros de data
      const dataLimitePassado = new Date(agora);
      dataLimitePassado.setDate(dataLimitePassado.getDate() - 7);
      dataLimitePassado.setHours(0, 0, 0, 0);

      const dataLimiteAmanha = new Date(agora);
      dataLimiteAmanha.setDate(dataLimiteAmanha.getDate() + 2);

      const dadosFiltrados = dadosTodos.filter((item: any) => {
        if (!item.date) return false;
        const dataItem = new Date(item.date + "T12:00:00");
        return dataItem >= dataLimitePassado && dataItem <= dataLimiteAmanha;
      });

      // Ordenar por data
      dadosFiltrados.sort((a: any, b: any) => {
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      });

      setHistory(dadosFiltrados);

      // Encontrar item de amanhã
      const amanha = new Date(agora);
      amanha.setDate(amanha.getDate() + 1);
      const dataAmanhaStr = amanha.toISOString().split("T")[0];

      const achouAmanha = dadosTodos.find(
        (item: any) => item.date === dataAmanhaStr,
      );
      setItemAmanha(achouAmanha || null);
    } catch (err) {
      console.error("Erro no fetch:", err);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchHistory();
    }, []),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchHistory();
    setRefreshing(false);
  };

  const isTimeAllowed = () => {
    const now = new Date();
    now.setHours(now.getHours()); // Fuso
    const h = now.getHours();
    return h >= 6 && h < 18;
  };

  const handleEditTomorrow = async () => {
    if (!itemAmanha) return;
    try {
      setLoading(true);
      const novaPresenca = !itemAmanha.presenca;

      // Atualização Visual Imediata
      const itemAntigo = { ...itemAmanha };
      setItemAmanha({ ...itemAmanha, presenca: novaPresenca });

      setHistory((prev) =>
        prev.map((item) =>
          item.date === itemAmanha.date
            ? { ...item, presenca: novaPresenca }
            : item,
        ),
      );

      // Envia pro servidor
      await api.post("/marking", {
        date: itemAmanha.date,
        presence: novaPresenca,
      });

      Toast.show({
        type: "success",
        text1: "Tudo certo! 👍",
        text2: `Sua presença para amanhã mudou para: ${novaPresenca ? "Sim" : "Não"}`,
        position: "top",
        visibilityTime: 3000,
      });

      // --- CORREÇÃO AQUI: (error: any) ---
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: "Ops!",
        text2:
          error.response?.data?.detail || "Não foi possível alterar agora.",
        position: "top",
      });

      // Se deu erro, recarrega o original
      fetchHistory();
    } finally {
      setLoading(false);
    }
  };

  const formatDateBR = (date: string) => {
    if (!date) return "--/--";
    return date.split("-").reverse().join("/");
  };

  const renderPresenca = (p: any) => (p === true || p === 1 ? "Sim" : "Não");
  const podeEditar = isTimeAllowed();

  return (
    <View style={styles.container}>
      <Header title="Histórico" backRoute="/main" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#1B5E20"]}
          />
        }
      >
        <View style={styles.tableContainer}>
          <View style={styles.tableHeader}>
            <Text style={[styles.cell, styles.headerText]}>Data</Text>
            <Text style={[styles.cell, styles.headerText]}>Prato</Text>
            <Text style={[styles.cell, styles.headerText]}>Vai?</Text>
          </View>

          {history.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons
                name="calendar-remove"
                size={40}
                color="#ccc"
              />
              <Text style={styles.emptyText}>Nenhum registro encontrado.</Text>
              <TouchableOpacity
                onPress={fetchHistory}
                style={{ marginTop: 10 }}
              >
                <Text style={{ color: "#1B5E20", fontWeight: "bold" }}>
                  Tentar novamente
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            history.map((item, index) => (
              <View
                key={index}
                style={[styles.tableRow, index % 2 === 0 ? styles.zebra : {}]}
              >
                <Text style={styles.cell}>{formatDateBR(item.date)}</Text>
                <Text style={styles.cell} numberOfLines={1}>
                  {item.prato_principal || "Lanche"}
                </Text>

                <View style={styles.cellBadgeContainer}>
                  <View
                    style={[
                      styles.badge,
                      item.presenca ? styles.badgeSim : styles.badgeNao,
                    ]}
                  >
                    <Text style={styles.badgeText}>
                      {renderPresenca(item.presenca)}
                    </Text>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>

        {itemAmanha && (
          <View style={styles.cardAmanha}>
            <Text style={styles.cardTitle}>
              {podeEditar
                ? "Opção para amanhã:"
                : "Alteração Fechada (06h-18h)"}
            </Text>

            <TouchableOpacity
              style={[styles.btnAction, !podeEditar && styles.btnDisabled]}
              onPress={handleEditTomorrow}
              disabled={!podeEditar || loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <MaterialCommunityIcons
                    name={podeEditar ? "pencil" : "lock"}
                    size={20}
                    color="#fff"
                    style={{ marginRight: 8 }}
                  />
                  <Text style={styles.btnText}>
                    {podeEditar ? "Alterar Presença" : "Fora do Horário"}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F7FA",
  },

  // --- SCROLL CONTENT ---
  scrollContent: {
    paddingTop: 20,
    paddingBottom: 120,
    alignItems: "center",
    width: "100%",
  },

  // --- TABELA ---
  tableContainer: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 8,
    overflow: "hidden",
    elevation: 3,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#2E7D32",
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  headerText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 14,
    textAlign: "center",
    flex: 1,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: "center",
  },
  zebra: {
    backgroundColor: "#FAFAFA",
  },
  cell: {
    flex: 1,
    textAlign: "center",
    fontSize: 14,
    color: "#333",
  },

  // --- CAIXINHA PEQUENA (Sim/Não) ---
  cellBadgeContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    width: 60, // Largura fixa e pequena
    paddingVertical: 4,
    borderRadius: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeSim: {
    backgroundColor: "#C8E6C9", // Verde claro
  },
  badgeNao: {
    backgroundColor: "#FFCDD2", // Vermelho claro
  },
  badgeText: {
    fontWeight: "bold",
    fontSize: 12,
    color: "#333",
  },

  // --- CARD AMANHÃ ---
  cardAmanha: {
    width: "90%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    elevation: 2,
    alignItems: "center",
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 16,
    color: "#333",
    fontWeight: "bold",
    marginBottom: 15,
  },
  btnAction: {
    backgroundColor: "#57B2A4",
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    width: "100%",
    justifyContent: "center",
  },
  btnDisabled: {
    backgroundColor: "#B0BEC5",
  },
  btnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },

  // --- ESTADOS VAZIOS ---
  emptyContainer: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyText: {
    color: "#888",
    marginTop: 10,
  },
});
