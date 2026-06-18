import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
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
  containerTextDate: {
    width: 100,
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "column",
  },
  textDateBox: {
    color: "#1B5E20",
    fontFamily: "Poppins_700Bold",
    fontSize: 20,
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
  divider: {
    height: 1,
    width: "100%",
    backgroundColor: "#bcbdbe",
    marginVertical: 16,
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
});

export default styles;
