import {
  Poppins_400Regular,
  Poppins_700Bold,
  useFonts,
} from "@expo-google-fonts/poppins";
import { FontAwesome, MaterialCommunityIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { GoogleSignin } from "@react-native-google-signin/google-signin/";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  BackHandler, // <--- Importante: Adicionei isso
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Toast from "react-native-toast-message";
import api from "../services/api";
import styles from "./styles";

// Configuração do Google
GoogleSignin.configure({
  webClientId:
    "212738548097-ovpdkcubj1ejlolphbqber0imb4qt9e5.apps.googleusercontent.com",
  offlineAccess: true,
  forceCodeForRefreshToken: false,
  scopes: ["profile", "email"],
});

export default function ModalScreen() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Função auxiliar para mostrar erros
  const showErrorToast = (message: string) => {
    Toast.show({
      type: "error",
      text1: "Ops!",
      text2: message,
      position: "top",
      visibilityTime: 4000,
    });
  };

  // --- TRAVA DO BOTÃO VOLTAR ---
  // Impede que o usuário volte para a Home depois de fazer logout
  useEffect(() => {
    const backAction = () => {
      // Fecha o app quando aperta voltar na tela de login
      BackHandler.exitApp();
      return true; // Retornar true impede a ação padrão de "voltar tela"
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction,
    );

    return () => backHandler.remove();
  }, []);

  // Verifica se já está logado ao abrir (Auto-Login)
  useEffect(() => {
    const checkToken = async () => {
      const token = await AsyncStorage.getItem("token");
      if (token) {
        router.replace("/main");
      }
    };
    checkToken();
  }, []);

  // --- LOGIN COM GOOGLE ---
  async function handleGoogleSignIn() {
    try {
      setLoading(true);
      await GoogleSignin.hasPlayServices();
      const result = await GoogleSignin.signIn();

      const userGoogle = result.data ? result.data.user : (result as any).user;
      const idToken = result.data
        ? result.data.idToken
        : (result as any).idToken;

      if (!idToken) {
        setLoading(false);
        showErrorToast("Não foi possível obter o token do Google.");
        return;
      }

      const responseApi = await api.post("/auth/google-login", {
        id_token: idToken,
        email: userGoogle.email,
      });

      const { access_token, refresh_token, user } = responseApi.data;

      await AsyncStorage.setItem("token", access_token);
      await AsyncStorage.setItem("refresh_token", refresh_token);

      Toast.show({
        type: "success",
        text1: "Bem-vindo!",
        text2: `Olá, ${user.name || "Estudante"}!`,
      });

      router.replace("/main");
    } catch (error: any) {
      if (error.code === "7" || error.message?.includes("Canceled")) {
        console.log("Login cancelado pelo usuário");
      } else {
        console.error("Erro Google:", error);
        showErrorToast("Falha ao conectar com Google.");
      }
    } finally {
      setLoading(false);
    }
  }

  // --- LOGIN APENAS COM E-MAIL ---
  const handleLogin = async () => {
    if (email.trim() === "") {
      showErrorToast("Por favor, digite seu e-mail.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login-email-only", {
        email: email.trim(),
      });

      const { access_token, refresh_token, user } = response.data;

      await AsyncStorage.setItem("token", access_token);
      await AsyncStorage.setItem("refresh_token", refresh_token);

      if (user.is_new) {
        Toast.show({
          type: "success",
          text1: "Conta Criada!",
          text2: "Seja bem-vindo ao biteByte!",
        });
      } else {
        Toast.show({
          type: "success",
          text1: "Bem-vindo de volta!",
          text2: "Login realizado com sucesso.",
        });
      }

      router.replace("/main");
    } catch (err: any) {
      console.error(err);
      const msg =
        err.response?.data?.detail || "Erro ao conectar com o servidor.";
      showErrorToast(typeof msg === "string" ? msg : "Erro no login");
    } finally {
      setLoading(false);
    }
  };

  const [fontsLoaded] = useFonts({
    Poppins_400Regular,
    Poppins_700Bold,
  });

  if (!fontsLoaded) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#FFA000" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.box}>
        <MaterialCommunityIcons
          name="cookie-outline"
          size={40}
          color="#fff"
          style={{ marginTop: 20 }}
        />
        <Text style={styles.title}>biteByte</Text>
      </View>

      <View style={styles.boxTwo}>
        <Text style={styles.login}>Acesso</Text>

        <TextInput
          value={email}
          placeholder="example@estudante.ifms.edu.br"
          style={styles.input}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        {/* Botão Entrar (E-mail) */}
        <TouchableOpacity
          style={styles.btn}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.btnText}>Entrar</Text>
          )}
        </TouchableOpacity>

        {/* Botão Google */}
        <TouchableOpacity
          style={styles.bntGoogle}
          onPress={handleGoogleSignIn}
          disabled={loading}
        >
          <FontAwesome name="google" size={24} color="black" />
          <Text style={styles.bntTextGoogle}>Entrar com Google</Text>
        </TouchableOpacity>

        <Text
          style={{
            textAlign: "center",
            color: "#666",
            marginTop: 20,
            fontSize: 12,
            paddingHorizontal: 20,
          }}
        >
          Se for seu primeiro acesso, sua conta será criada automaticamente ao
          entrar.
        </Text>
      </View>
    </View>
  );
}
