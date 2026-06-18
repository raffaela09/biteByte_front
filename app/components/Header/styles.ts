import Constants from "expo-constants";
import { StyleSheet } from "react-native";

const statusBarHeight = Constants.statusBarHeight;

const styles = StyleSheet.create({
  header: {
    width: "100%",
    height: 100,
    backgroundColor: "#1B5E20",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: statusBarHeight,
    paddingHorizontal: 20,
    elevation: 4,
  },
  titleHeader: {
    color: "#ffff",
    fontSize: 22,
    fontWeight: "bold",
    fontFamily: "Poppins_700Bold",
  },
  backButton: {
    padding: 5,
  },
  placeholder: {
    width: 38,
  },
});

export default styles;
