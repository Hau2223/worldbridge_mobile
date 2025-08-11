import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import axios from "axios";

export default function App() {
  const [isConnected, setIsConnected] = useState(true);

  // Theo dõi kết nối mạng
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      console.log("Kết nối:", state.isConnected);
      setIsConnected(state.isConnected ?? false);
    });

    return () => unsubscribe();
  }, []);

  // Chặn request nếu không có mạng
  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use(
      config => {
        if (!isConnected) {
          console.warn("🚫 Không có mạng - Hủy request:", config.url);
          return Promise.reject({ message: "No internet connection" });
        }
        return config;
      },
      error => Promise.reject(error)
    );

    return () => {
      axios.interceptors.request.eject(requestInterceptor);
    };
  }, [isConnected]);

  // Test API khi mở app
  useEffect(() => {
    axios.get("https://jsonplaceholder.typicode.com/posts/1")
      .then(res => console.log("✅ Dữ liệu:", res.data))
      .catch(err => console.log("❌ Lỗi API:", err.message));
  }, [isConnected]);

  return (
    <View style={styles.container}>
      {!isConnected && (
        <View style={styles.banner}>
          <Text style={styles.bannerText}>⚠ Không có kết nối mạng</Text>
        </View>
      )}
      <Text style={styles.text}>Ứng dụng của tôi</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  banner: {
    position: "absolute",
    top: 0,
    width: "100%",
    backgroundColor: "red",
    padding: 10,
    zIndex: 999,
  },
  bannerText: { color: "#fff", textAlign: "center" },
  text: { fontSize: 18 },
});
