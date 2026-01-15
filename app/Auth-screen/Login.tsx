import { auth } from "@/config/firebase";
import { useRouter } from "expo-router";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../../contexts/AuthContext";
// Tambahan Icon untuk tampilan mirip desain
import { FontAwesome, Ionicons } from '@expo/vector-icons';

export default function LoginScreen() {
    const router = useRouter();
    const { user } = useAuth();
    const [email, setEmail] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [loading, setLoading] = useState(false);

    // --- LOGIKA TIDAK DIUBAH (Sesuai Permintaan) ---
    useEffect(() => {
        if (user) {
            router.replace("/");
        }
    }, [user]);

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert("Error", "Please fill in all fields");
            return;
        }
        setLoading(true);
        try {
            await signInWithEmailAndPassword(auth, email, password);
        } catch (error: any) {
            Alert.alert("Login Error", error.message);
        } finally {
            setLoading(false);
        }
    };
    // ------------------------------------------------

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                    
                    {/* Header: Tombol Back */}
                    <TouchableOpacity style={styles.backButtonIcon} onPress={() => router.back()}>
                        <Ionicons name="chevron-back" size={24} color="#333" />
                    </TouchableOpacity>

                    {/* Title Section */}
                    <Text style={styles.title}>Welcome Back 👋</Text>
                    <Text style={styles.subtitle}>
                        Please login to your Streamline account to continue using our services.
                    </Text>

                    {/* Form Inputs */}
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            placeholder="Email"
                            placeholderTextColor="#999"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                    </View>
                    
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            placeholder="Password"
                            placeholderTextColor="#999"
                            value={password}
                            secureTextEntry
                            onChangeText={setPassword}
                            autoCapitalize="none"
                        />
                    </View>

                    {/* Lupa Password (Opsional - UI aesthetic) */}
                    <TouchableOpacity style={{ alignSelf: 'flex-end', marginBottom: 24 }}>
                        <Text style={styles.forgotPassText}>Forgot Password?</Text>
                    </TouchableOpacity>

                    {/* Primary Button (Warna Orange) */}
                    <TouchableOpacity
                        style={styles.primaryButton}
                        onPress={handleLogin}
                        disabled={loading}
                    >
                        {loading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.primaryButtonText}>Login</Text>
                        )}
                    </TouchableOpacity>

                    {/* Divider OR */}
                    <View style={styles.dividerContainer}>
                        <View style={styles.line} />
                        <Text style={styles.orText}>Or</Text>
                        <View style={styles.line} />
                    </View>

                    {/* Social Media Buttons (UI Only) */}
                    <View style={styles.socialContainer}>
                        <SocialButton icon={<FontAwesome name="google" size={20} color="#EA4335" />} />
                        <SocialButton icon={<FontAwesome name="apple" size={22} color="#000" />} />
                        <SocialButton icon={<FontAwesome name="facebook" size={20} color="#1877F2" />} />
                    </View>

                    {/* Footer Register Link */}
                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Don't have an account? </Text>
                        <TouchableOpacity onPress={() => router.push("/Auth-screen/Register")}>
                            <Text style={styles.linkText}>Sign up instead</Text>
                        </TouchableOpacity>
                    </View>

                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

// Komponen Kecil untuk Tombol Sosmed
function SocialButton({ icon }: { icon: React.ReactNode }) {
    return (
        <TouchableOpacity style={styles.socialBtn}>
            {icon}
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    safeArea: { 
        flex: 1, 
        backgroundColor: '#F9FAFB'
    },
    container: { 
        padding: 24,
        flexGrow: 1, 
        marginTop: 20
    },
    
    // Header Styles
    backButtonIcon: {
        width: 40, 
        height: 40, 
        backgroundColor: '#fff', 
        borderRadius: 8,
        justifyContent: 'center', 
        alignItems: 'center', 
        marginBottom: 24,
        borderWidth: 1, 
        borderColor: '#f0f0f0'
    },
    title: { 
        fontSize: 28, 
        fontWeight: 'bold', 
        color: '#111', 
        marginBottom: 8,
        textAlign: 'center'
    },
    subtitle: { 
        fontSize: 14, 
        color: '#666', 
        lineHeight: 22, 
        marginBottom: 32,
        textAlign: 'center'
    },

    // Input Styles (Menggunakan Shadow dan Radius besar)
    inputContainer: {
        backgroundColor: '#fff',
        borderRadius: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#eee',
        // Shadow effect
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    input: {
        paddingVertical: 16,
        paddingHorizontal: 20,
        fontSize: 16,
        color: '#333',
    },

    // Text Styles
    forgotPassText: {
        color: '#FF6F43', // Warna Orange
        fontWeight: '600',
        fontSize: 14
    },

    // Button Styles
    primaryButton: {
        backgroundColor: '#FF6F43', // Orange sesuai desain
        paddingVertical: 16, 
        borderRadius: 12, 
        alignItems: 'center', 
        marginBottom: 32,
        // Button Shadow
        shadowColor: '#FF6F43', 
        shadowOpacity: 0.3, 
        shadowOffset: { width: 0, height: 4 }, 
        shadowRadius: 8,
        elevation: 4
    },
    primaryButtonText: { 
        color: '#fff', 
        fontSize: 16, 
        fontWeight: 'bold' 
    },

    // Divider Styles
    dividerContainer: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        marginBottom: 32 
    },
    line: { 
        flex: 1, 
        height: 1, 
        backgroundColor: '#ddd' 
    },
    orText: { 
        marginHorizontal: 16, 
        color: '#999' 
    },

    // Social Buttons Styles
    socialContainer: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        marginBottom: 40 
    },
    socialBtn: {
        flex: 1, 
        backgroundColor: '#fff', 
        paddingVertical: 14, 
        borderRadius: 12,
        alignItems: 'center', 
        borderWidth: 1, 
        borderColor: '#eee', 
        marginHorizontal: 6
    },

    // Footer Styles
    footer: { 
        flexDirection: 'row', 
        justifyContent: 'center',
        marginBottom: 20
    },
    footerText: { 
        color: '#666' 
    },
    linkText: { 
        color: '#FF6F43', 
        fontWeight: 'bold' 
    },
});