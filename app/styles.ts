import { StyleSheet } from "react-native";


const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center", // centraliza verticalmente
    alignItems: "center",
    backgroundColor: "#1B5E20"
  },

  box: {
    flexDirection: "row", // ícone e texto lado a lado
    alignItems: "center",
    justifyContent: "center",
    // backgroundColor: "#1B5E20",
    height: "30%",
    width: "100%",
    
  },
  title: {
    marginTop: 20,
    fontSize: 32,
    color: "#ffff",
    fontFamily: "Poppins_700Bold",
  },
  input: {
    justifyContent: "space-between",
    width: "90%",
    height: 50,
    borderWidth: 3,
    borderColor: "#F9A825",
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 16,
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "center",

    // sombra iOS
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,

    // sombra Android
    elevation: 5,
    backgroundColor: "#E0E0E0",
  },
  btn: {
    borderRadius:12,
    marginTop: 12,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    width: "80%",
    backgroundColor: "#1B5E20",

    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,

    elevation: 5,

  }, 
  btnText:{
    color: "#ffff",
    fontSize: 16,
    fontWeight: "bold",
    fontFamily: "Poppins_400Regular",
  },
  info: {
    marginTop: 12,
    fontSize: 12,
  },
  btnRegister: {
    marginTop: 30,
    backgroundColor: "#ffff",
    margin: 12
  },
  registerInfo: {
    color: "#424242",
    fontFamily: "Poppins_400Regular",
    fontSize: 16
  },
  msgError: {
    fontFamily: "Poppins_400Regular",
    fontSize: 16,
    color: "red",
    marginTop: 12 
  },
  boxTwo:{
    alignItems: "center", 
    width: "100%",
    height: "70%",
    backgroundColor: "#ffff",
    marginTop: 16,
    borderTopLeftRadius: "6%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,

    elevation: 5,

  },
  login: {
    fontFamily: "Poppins_700Bold",
    fontSize: 25,
    color: "#424242",
    marginBottom: 20,
    marginTop: 20,
  },
  inputPass: {
    width: "90%", 
    height: 50,
    fontSize: 16,
  },
  bntGoogle: {
    flexDirection: "row",
    // borderWidth: 1,
    borderRadius:12,
    marginTop: 12,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    width: "80%",
 // Shadow para iOS
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
  shadowRadius: 4,

  // Shadow para Android
  elevation: 3,

  backgroundColor: "#ccc", 
  },
  bntTextGoogle: {
    color: "black", 
    fontWeight: "bold",
    fontSize: 16,
    marginLeft: 5
  }

});

export default styles