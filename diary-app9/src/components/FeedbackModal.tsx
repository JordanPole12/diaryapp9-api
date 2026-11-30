import { useEffect, useRef } from "react";
import {
    ActivityIndicator,
    Animated,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

export type FeedbackModalType =
    | "confirm"
    | "loading"
    | "success"
    | "error";

interface FeedbackModalProps {
    visible: boolean;
    type: FeedbackModalType;
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    onConfirm?: () => void;
    onCancel?: () => void;
}

export default function FeedbackModal({
    visible,
    type,
    title,
    message,
    confirmLabel = "Lanjutkan",
    cancelLabel = "Batal",
    onConfirm,
    onCancel,
}: FeedbackModalProps) {
    const opacity = useRef(new Animated.Value(0)).current;
    const scale = useRef(new Animated.Value(0.88)).current;

    useEffect(() => {
        if (visible) {
            opacity.setValue(0);
            scale.setValue(0.88);

            Animated.parallel([
                Animated.timing(opacity, {
                    toValue: 1,
                    duration: 180,
                    useNativeDriver: true,
                }),
                Animated.spring(scale, {
                    toValue: 1,
                    friction: 7,
                    tension: 75,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [visible, opacity, scale]);

    const isConfirm = type === "confirm";
    const isLoading = type === "loading";
    const isSuccess = type === "success";

    const icon = isSuccess
        ? "✓"
        : type === "error"
            ? "!"
            : type === "confirm"
                ? "?"
                : "";

    const iconStyle = isSuccess
        ? styles.successIcon
        : type === "error"
            ? styles.errorIcon
            : styles.confirmIcon;

    return (
        <Modal
            visible={visible}
            transparent
            animationType="none"
            statusBarTranslucent
            onRequestClose={isLoading ? undefined : onCancel}
        >
            <View style={styles.overlay}>
                <Animated.View
                    style={[
                        styles.backdrop,
                        { opacity },
                    ]}
                />

                <Animated.View
                    style={[
                        styles.dialog,
                        {
                            opacity,
                            transform: [{ scale }],
                        },
                    ]}
                >
                    <View style={[styles.iconCircle, isLoading && styles.loadingCircle]}>
                        {isLoading ? (
                            <ActivityIndicator size="large" color="#2563EB" />
                        ) : (
                            <Text style={[styles.icon, iconStyle]}>
                                {icon}
                            </Text>
                        )}
                    </View>

                    <Text style={styles.title}>{title}</Text>
                    <Text style={styles.message}>{message}</Text>

                    {!isLoading && (
                        <View style={styles.actions}>
                            {isConfirm && (
                                <Pressable
                                    style={({ pressed }) => [
                                        styles.cancelButton,
                                        pressed && styles.pressed,
                                    ]}
                                    onPress={onCancel}
                                >
                                    <Text style={styles.cancelText}>
                                        {cancelLabel}
                                    </Text>
                                </Pressable>
                            )}

                            <Pressable
                                style={({ pressed }) => [
                                    styles.confirmButton,
                                    type === "error" && styles.errorButton,
                                    pressed && styles.pressed,
                                ]}
                                onPress={onConfirm}
                            >
                                <Text style={styles.confirmText}>
                                    {isConfirm ? confirmLabel : "Mengerti"}
                                </Text>
                            </Pressable>
                        </View>
                    )}
                </Animated.View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
    },
    backdrop: {
        ...StyleSheet.absoluteFill,
        backgroundColor: "rgba(15, 23, 42, 0.58)",
    },
    dialog: {
        width: "100%",
        maxWidth: 390,
        backgroundColor: "#FFFFFF",
        borderRadius: 22,
        padding: 26,
        alignItems: "center",
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.18,
        shadowRadius: 24,
        elevation: 12,
    },
    iconCircle: {
        width: 66,
        height: 66,
        borderRadius: 33,
        backgroundColor: "#DBEAFE",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 18,
    },
    loadingCircle: {
        backgroundColor: "#EFF6FF",
    },
    icon: {
        fontSize: 34,
        fontWeight: "800",
    },
    confirmIcon: {
        color: "#2563EB",
    },
    successIcon: {
        color: "#059669",
    },
    errorIcon: {
        color: "#DC2626",
    },
    title: {
        fontSize: 21,
        fontWeight: "800",
        color: "#0F172A",
        textAlign: "center",
    },
    message: {
        fontSize: 14,
        lineHeight: 22,
        color: "#64748B",
        textAlign: "center",
        marginTop: 10,
    },
    actions: {
        flexDirection: "row",
        width: "100%",
        gap: 10,
        marginTop: 25,
    },
    cancelButton: {
        flex: 1,
        minHeight: 48,
        borderRadius: 11,
        borderWidth: 1,
        borderColor: "#CBD5E1",
        justifyContent: "center",
        alignItems: "center",
    },
    cancelText: {
        color: "#475569",
        fontSize: 14,
        fontWeight: "700",
    },
    confirmButton: {
        flex: 1,
        minHeight: 48,
        borderRadius: 11,
        backgroundColor: "#2563EB",
        justifyContent: "center",
        alignItems: "center",
    },
    errorButton: {
        backgroundColor: "#DC2626",
    },
    confirmText: {
        color: "#FFFFFF",
        fontSize: 14,
        fontWeight: "700",
    },
    pressed: {
        opacity: 0.78,
    },
});

