import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import api from "services/api";
import styles from './styles';

export default function RegisterScreen() {
  const router = useRouter();

  const [name, setName] = useState(""); 
  const [email, setEmail] = useState("");
  const [ra, setRa] = useState("");
  const [password, setPassword] = useState(""); 
  const [error, setError] = useState(""); //guarda a mensagem de erro
  const [showPassword, setShowPassword] = useState(false); //para controlar se a senha vai ser mostrada ou ocultada

  function isValidEmail(email: string) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }


  //func pra chamar o axios
  const handleRegister = async () => {
    //verifica se escreveu seu nome
    if (name == ""){
      setError("Digite seu nome.")
      return;
    }
    //verifica se é um email valido
    if (!isValidEmail(email)){
      setError("Digite um e-mail válido.")
      return;
    };
    //verifica se é um ra valido
    if (ra.length < 5){
      setError("Digite um RA válido.")
      return;
    };
    //verifica se a senha tem 6 caracteres
    if (password.length < 6){
      setError("A senha precisa ter pelo menos 6 carácteres.")
      return;
    }
    //limpa o erro anterior
    setError(""); 
    //tenta enviar os dados para a api
    try {
      const response = await api.post("/auth/register", {
        name,
        ra: Number(ra),
        email,
        password,
      });

      console.log(response.data);
      router.push("./"); //volta para login após criar a conta - melhor voltar pro login ou ir direto para a tela principal?
      //lembrar de fazer um botao de voltar
    } catch (err: any) {
      console.log(err.response?.data?.detail);

      //ve se o erro é um array
      if (Array.isArray(err.response?.data?.detail)) {
        //transforma cada erro em string
        const messages = err.response.data.detail.map(
          //
          (d: any) => `${d.loc.join(" > ")}: ${d.msg}`
        );
        //atualiza o erro pra mostrar pro user
        setError(messages.join("\n"));
      } else {
        //caso o erro nao seja um array
        setError(err.response?.data?.detail || "Erro ao criar conta");
      }
    }
  };


  return (
    <View style={styles.container}>
      <View style={styles.test}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={28} color="#ffff" marginTop="20"/>
        </TouchableOpacity>
      </View>

    
      <View style={styles.box}>
        <MaterialCommunityIcons name="cookie-outline" size={40} color="#ffff" />
        <Text style={styles.title}>biteByte</Text>
      </View>

      <View style={styles.boxTwo}>
        <Text style={styles.register}>Criar conta</Text>
            <TextInput
          value={name}
          placeholder='Digite seu nome'
          style={styles.input}
          onChangeText={setName}
        />

        <TextInput
          value={email}
          placeholder='Digite seu email'
          style={styles.input}
          onChangeText={setEmail}
          autoCapitalize='none'
        />

        <TextInput
          value={ra}
          placeholder='Digite seu RA'
          style={styles.input}
          onChangeText={setRa}
          keyboardType='numeric'
        />

        <View style={styles.input}>
          <TextInput
            value={password}
            placeholder='Digite sua senha'
            style={styles.inputPass}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
          />
          <TouchableOpacity
            onPress={() => setShowPassword(prev => !prev)}
          >
            <MaterialCommunityIcons
              name={showPassword ? "eye-off" : "eye"}
              size={24}
              color="#424242"
            />
          </TouchableOpacity>
        </View>

        {error ? <Text style={styles.msgError}>{error}</Text> : null}

        <TouchableOpacity style={styles.btn} onPress={handleRegister}>
          <Text style={styles.btnText}>Criar conta</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.boxLogin} onPress={() => router.push('./')}>
          <Text style={styles.login}>Já possui conta? Faça login!</Text>
        </TouchableOpacity>
      </View>
 
    </View>
  );
}
