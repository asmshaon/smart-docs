/**
 * Login screen for Personal Docs
 */

import { ThemedView } from "@/components/themed-view";
import { AppTheme } from "@/constants/theme";
import { useAuthStore } from "@/store/auth-store";
import { Ionicons } from "@expo/vector-icons";
import * as AuthSession from "expo-auth-session";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "@/lib/supabase";

WebBrowser.maybeCompleteAuthSession();

export function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuthStore();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);

    if (error) {
      Alert.alert("Login Failed", error);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);

    try {
      // For Expo Go, use the Expo Go redirect URL format
      // The redirect URL will be: exp://192.168.68.111:8081/--/auth
      const redirectUrl = AuthSession.makeRedirectUri({
        path: "/auth",
      });

      console.log("Redirect URL:", redirectUrl);

      // IMPORTANT: Make sure this URL is added to your Supabase Redirect URLs!
      // Supabase Dashboard > Authentication > URL Configuration

      // Get OAuth URL from Supabase
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: redirectUrl,
        },
      });

      if (error) {
        console.error("OAuth error:", error);
        Alert.alert("Google Sign-In Failed", error.message);
        setLoading(false);
        return;
      }

      if (!data?.url) {
        Alert.alert("Google Sign-In Failed", "Failed to get OAuth URL");
        setLoading(false);
        return;
      }

      console.log("Opening OAuth URL:", data.url);

      // Open the auth session
      const result = await WebBrowser.openAuthSessionAsync(
        data.url,
        redirectUrl,
      );

      console.log("WebBrowser result type:", result.type);

      if (result.type === "success") {
        // Check if URL contains tokens
        const resultUrl = (result as any).url;
        console.log("Result URL:", resultUrl);

        if (resultUrl && resultUrl.includes("access_token")) {
          // Parse tokens from URL hash fragment
          // The URL format is: exp://.../--/auth#access_token=...&refresh_token=...
          const hash = resultUrl.split("#")[1];
          const params = new URLSearchParams(hash);
          const accessToken = params.get("access_token");
          const refreshToken = params.get("refresh_token");

          console.log("Access token:", accessToken ? "Found" : "Not found");
          console.log("Refresh token:", refreshToken ? "Found" : "Not found");

          if (accessToken) {
            // Set the session with Supabase
            const { error: sessionError } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken || "",
            });

            if (sessionError) {
              console.error("Session error:", sessionError);
              Alert.alert("Google Sign-In Failed", sessionError.message);
              setLoading(false);
              return;
            }

            console.log("Session set successfully");
            setLoading(false);
            return;
          }
        }

        // If no direct tokens, the auth.tsx screen should handle it via deep link
        console.log("Waiting for deep link callback...");
        setTimeout(() => {
          setLoading(false);
        }, 3000);
      } else if (result.type === "cancel") {
        console.log("User cancelled sign-in");
        setLoading(false);
      } else {
        console.log("Auth result type:", result.type);
        Alert.alert("Google Sign-In Failed", "Unable to complete sign-in");
        setLoading(false);
      }
    } catch (err) {
      console.error("Auth session error:", err);
      Alert.alert("Google Sign-In Failed", "An unexpected error occurred");
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ThemedView style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Personal Docs</Text>
          <Text style={styles.subtitle}>Your Personal Document Vault</Text>
        </View>

        <View style={styles.form}>
          {/* Google Sign-In Button */}
          <TouchableOpacity
            style={[styles.googleButton, loading && styles.buttonDisabled]}
            onPress={handleGoogleSignIn}
            disabled={loading}
          >
            <Ionicons
              name="logo-google"
              size={24}
              color="#DB4437"
              style={styles.googleIcon}
            />
            <Text style={styles.googleButtonText}>Continue with Google</Text>
            {loading && (
              <ActivityIndicator color="#DB4437" style={styles.googleLoading} />
            )}
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Email/Password Form */}
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#999"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#999"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Sign In</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push("/signup")}>
            <Text style={styles.linkText}>Don't have an account? Sign Up</Text>
          </TouchableOpacity>
        </View>
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
  },
  header: {
    marginBottom: 40,
    alignItems: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
  },
  form: {
    width: "100%",
  },
  input: {
    backgroundColor: "#f5f5f5",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    marginBottom: 16,
    color: "#000",
  },
  button: {
    backgroundColor: AppTheme.colors.primary,
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  linkText: {
    color: AppTheme.colors.primary,
    textAlign: "center",
    marginTop: 16,
    fontSize: 14,
  },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 24,
  },
  googleIcon: {
    marginRight: 12,
  },
  googleButtonText: {
    color: "#333",
    fontSize: 16,
    fontWeight: "600",
  },
  googleLoading: {
    marginLeft: 12,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#ddd",
  },
  dividerText: {
    marginHorizontal: 16,
    color: "#666",
    fontSize: 14,
  },
});
