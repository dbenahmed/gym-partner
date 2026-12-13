import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Pressable,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import useAuth from "@/context/authContext";
import SplashScreen from "@/components/ui/SplashScreen";
import { validatePassword, validateUsername, validateName } from "@/utils/validation";
import useThemeContext from "@/context/themeContext";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function SignUp() {
  const { colors } = useThemeContext();

  const styles = useMemo(
    () =>
      StyleSheet.create({
        container: {
          flex: 1,
          backgroundColor: colors.background,
        },
        headerBanner: {
          height: 168,
          width: "100%",
        },
        headerScrim: {
          flex: 1,
          backgroundColor: "rgba(15, 23, 42, 0.72)",
          justifyContent: "flex-end",
          paddingHorizontal: 24,
          paddingBottom: 24,
        },
        brandTag: {
          color: "#93C5FD",
          fontFamily: "outfitb",
          fontSize: 12,
          letterSpacing: 1.2,
          marginBottom: 4,
        },
        headerTitle: {
          color: "#FFFFFF",
          fontFamily: "outfitb",
          fontSize: 26,
        },
        headerSubtitle: {
          color: "#CBD5E1",
          fontFamily: "outfitr",
          fontSize: 13,
          marginTop: 2,
        },
        formSheet: {
          flex: 1,
          backgroundColor: colors.surface,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          marginTop: -18,
          paddingHorizontal: 24,
          paddingTop: 24,
          paddingBottom: 32,
          borderTopWidth: 1,
          borderColor: colors.border,
        },
        nameRow: {
          flexDirection: "row",
          gap: 12,
        },
        fieldGroup: {
          marginBottom: 14,
          flex: 1,
        },
        fieldLabel: {
          fontSize: 13,
          fontFamily: "outfitb",
          color: colors.textSecondary,
          marginBottom: 6,
        },
        inputRow: {
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: colors.surfaceSecondary,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: 14,
          paddingHorizontal: 12,
        },
        textInput: {
          flex: 1,
          paddingVertical: 13,
          paddingLeft: 8,
          fontSize: 15,
          fontFamily: "outfitr",
          color: colors.text,
        },
        submitButton: {
          paddingVertical: 15,
          backgroundColor: colors.tint,
          width: "100%",
          marginTop: 10,
          borderRadius: 14,
          alignItems: "center",
        },
        submitButtonText: {
          color: colors.onTint,
          fontSize: 16,
          fontFamily: "outfitb",
        },
        footerRow: {
          flexDirection: "row",
          justifyContent: "center",
          alignItems: "center",
          marginTop: 20,
          gap: 6,
        },
        footerText: {
          color: colors.textSecondary,
          fontFamily: "outfitr",
          fontSize: 14,
        },
        footerLink: {
          color: colors.tint,
          fontFamily: "outfitb",
          fontSize: 14,
        },
      }),
    [colors]
  );

  const router = useRouter();
  const [confpasword, setconfpasword] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const { register, splashLoading, setSplashLoading } = useAuth();

  const handleRegister = async () => {
    const usernameCheck = validateUsername(username);
    if (!usernameCheck.success) {
      Alert.alert("Error", usernameCheck.message);
      return;
    }
    const firstNameCheck = validateName(firstName);
    if (!firstNameCheck.success) {
      Alert.alert("Error", firstNameCheck.message);
      return;
    }
    const lastNameCheck = validateName(lastName);
    if (!lastNameCheck.success) {
      Alert.alert("Error", lastNameCheck.message);
      return;
    }
    const passwordCheck = validatePassword(password);
    if (!passwordCheck.success) {
      Alert.alert("Error", passwordCheck.message);
      return;
    }
    if (confpasword !== password) {
      Alert.alert("Error", "Passwords Do Not Match");
      return;
    }

    setSplashLoading(true);
    const res = await register(username, password, firstName, lastName);
    console.log("res", res);
    if (res.success) {
      Alert.alert("Success", res.message);
      router.push("/(auth)/signIn");
      setSplashLoading(false);
    } else {
      Alert.alert("Error", res.message);
      setSplashLoading(false);
    }
  };
  if (splashLoading) {
    return <SplashScreen />;
  }
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ImageBackground
          source={require("@/assets/images/manLog.jpg")}
          style={styles.headerBanner}
          resizeMode="cover"
        >
          <View style={styles.headerScrim}>
            <Text style={styles.brandTag}>GYM PARTNER</Text>
            <Text style={styles.headerTitle}>Create Account</Text>
            <Text style={styles.headerSubtitle}>
              Set up your profile to start tracking.
            </Text>
          </View>
        </ImageBackground>

        <View style={styles.formSheet}>
          <View style={styles.nameRow}>
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>First Name</Text>
              <View style={styles.inputRow}>
                <TextInput
                  placeholder="First"
                  value={firstName}
                  placeholderTextColor={colors.textMuted}
                  style={[styles.textInput, { paddingLeft: 2 }]}
                  onChangeText={(text) => setFirstName(text)}
                />
              </View>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Last Name</Text>
              <View style={styles.inputRow}>
                <TextInput
                  placeholder="Last"
                  value={lastName}
                  placeholderTextColor={colors.textMuted}
                  style={[styles.textInput, { paddingLeft: 2 }]}
                  onChangeText={(text) => setLastName(text)}
                />
              </View>
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Username</Text>
            <View style={styles.inputRow}>
              <MaterialCommunityIcons
                name="account-outline"
                size={20}
                color={colors.tint}
              />
              <TextInput
                placeholder="Choose a username"
                value={username}
                placeholderTextColor={colors.textMuted}
                autoCapitalize="none"
                style={styles.textInput}
                onChangeText={(text) => setUsername(text)}
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Password</Text>
            <View style={styles.inputRow}>
              <MaterialCommunityIcons
                name="lock-outline"
                size={20}
                color={colors.tint}
              />
              <TextInput
                placeholder="Create a password"
                secureTextEntry={true}
                placeholderTextColor={colors.textMuted}
                value={password}
                style={styles.textInput}
                onChangeText={(text) => setPassword(text)}
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Confirm Password</Text>
            <View style={styles.inputRow}>
              <MaterialCommunityIcons
                name="lock-check-outline"
                size={20}
                color={colors.tint}
              />
              <TextInput
                placeholder="Re-enter password"
                secureTextEntry={true}
                placeholderTextColor={colors.textMuted}
                value={confpasword}
                style={styles.textInput}
                onChangeText={(text) => setconfpasword(text)}
              />
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.submitButton}
            disabled={splashLoading}
            onPress={() => {
              handleRegister();
            }}
          >
            <Text style={styles.submitButtonText}>Create Account</Text>
          </TouchableOpacity>

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Already have an account?</Text>
            <Pressable onPress={() => router.push("/(auth)/signIn")}>
              <Text style={styles.footerLink}>Sign In</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
