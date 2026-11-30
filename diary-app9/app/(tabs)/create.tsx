import { useRef, useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { router } from "expo-router";

import { useAppDispatch, useAppSelector } from "../../src/redux/hooks";
import { createDiary } from "../../src/features/diary/diarySlice";
import FeedbackModal, {
    type FeedbackModalType,
} from "../../src/components/FeedbackModal";

export default function CreateScreen() {
    const dispatch = useAppDispatch();
    const creating = useAppSelector((state) => state.diary.creating);

    const submitting = useRef(false);

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");

    const [modalVisible, setModalVisible] = useState(false);
    const [modalType, setModalType] =
        useState<FeedbackModalType>("confirm");
    const [modalTitle, setModalTitle] = useState("");
    const [modalMessage, setModalMessage] = useState("");

    const showModal = (
        type: FeedbackModalType,
        title: string,
        message: string
    ) => {
        setModalType(type);
        setModalTitle(title);
        setModalMessage(message);
        setModalVisible(true);
    };

    const handleSubmit = () => {
        if (submitting.current || creating) return;

        const cleanTitle = title.trim();
        const cleanContent = content.trim();

        if (cleanTitle.length < 3) {
            showModal("error", "Judul belum valid", "Judul diary minimal 3 karakter.");
            return;
        }

        if (!cleanContent) {
            showModal("error", "Isi diary kosong", "Silakan tuliskan isi diary terlebih dahulu.");
            return;
        }

        showModal(
            "confirm",
            "Simpan diary?",
            `Diary "${cleanTitle}" akan disimpan ke dalam buku harianmu.`
        );
    };

    const confirmSubmit = async () => {
        if (submitting.current || creating) return;

        submitting.current = true;

        showModal(
            "loading",
            "Menyimpan diary...",
            "Mohon tunggu. Kami sedang menyimpan catatanmu."
        );

        try {
            await dispatch(
                createDiary({
                    title: title.trim(),
                    content: content.trim(),
                })
            ).unwrap();

            setTitle("");
            setContent("");

            showModal(
                "success",
                "Berhasil disimpan!",
                "Diary baru berhasil ditambahkan ke buku harianmu."
            );
        } catch (error) {
            const message =
                typeof error === "string"
                    ? error
                    : error instanceof Error
                        ? error.message
                        : "Diary gagal ditambahkan. Periksa koneksi API.";

            showModal("error", "Gagal menyimpan diary", message);
        } finally {
            submitting.current = false;
        }
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.page}>
                    <View style={styles.header}>
                        <View style={styles.iconBox}>
                            <Text style={styles.icon}>✎</Text>
                        </View>

                        <Text style={styles.heading}>Buat Diary</Text>
                        <Text style={styles.subtitle}>
                            Abadikan cerita, pengalaman, dan momen
                            berharga dalam buku harianmu.
                        </Text>
                    </View>

                    <View style={styles.form}>
                        <Text style={styles.sectionTitle}>Tulis Ceritamu</Text>
                        <Text style={styles.sectionSubtitle}>
                            Isi informasi berikut untuk membuat diary baru.
                        </Text>

                        <Text style={styles.label}>Judul Diary</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Contoh: Hari yang menyenangkan"
                            placeholderTextColor="#94A3B8"
                            value={title}
                            onChangeText={setTitle}
                            maxLength={255}
                            editable={!creating}
                        />

                        <View style={styles.labelRow}>
                            <Text style={styles.label}>Isi Diary</Text>
                            <Text style={styles.counter}>
                                {content.length} karakter
                            </Text>
                        </View>

                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Ceritakan pengalamanmu hari ini..."
                            placeholderTextColor="#94A3B8"
                            value={content}
                            onChangeText={setContent}
                            multiline
                            textAlignVertical="top"
                            editable={!creating}
                        />

                        <View style={styles.tip}>
                            <Text style={styles.tipIcon}>ⓘ</Text>
                            <Text style={styles.tipText}>
                                Ceritakan pengalamanmu dengan bebas.
                                Diary hanya bisa disimpan jika judul dan
                                isi sudah terisi.
                            </Text>
                        </View>

                        <Pressable
                            style={({ pressed }) => [
                                styles.button,
                                pressed && styles.buttonPressed,
                            ]}
                            onPress={handleSubmit}
                            disabled={creating}
                        >
                            <Text style={styles.buttonText}>
                                Simpan Diary →
                            </Text>
                        </Pressable>

                        <Pressable
                            style={styles.cancelButton}
                            onPress={() => router.replace("/(tabs)")}
                            disabled={creating}
                        >
                            <Text style={styles.cancelText}>
                                Kembali ke Home
                            </Text>
                        </Pressable>
                    </View>
                </View>
            </ScrollView>

            <FeedbackModal
                visible={modalVisible}
                type={modalType}
                title={modalTitle}
                message={modalMessage}
                confirmLabel="Ya, Simpan"
                cancelLabel="Periksa Lagi"
                onCancel={() => setModalVisible(false)}
                onConfirm={() => {
                    if (modalType === "confirm") {
                        void confirmSubmit();
                    } else if (modalType === "success") {
                        setModalVisible(false);
                        router.replace("/(tabs)");
                    } else {
                        setModalVisible(false);
                    }
                }}
            />
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F1F5F9",
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingVertical: 28,
    },
    page: {
        width: "100%",
        maxWidth: 680,
        alignSelf: "center",
    },
    header: {
        marginBottom: 24,
    },
    iconBox: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: "#DBEAFE",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 16,
    },
    icon: {
        fontSize: 27,
        color: "#2563EB",
    },
    heading: {
        fontSize: 30,
        fontWeight: "800",
        color: "#0F172A",
    },
    subtitle: {
        fontSize: 14,
        lineHeight: 22,
        color: "#64748B",
        marginTop: 7,
    },
    form: {
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 24,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 2,
    },
    sectionTitle: {
        fontSize: 19,
        fontWeight: "700",
        color: "#0F172A",
    },
    sectionSubtitle: {
        fontSize: 13,
        color: "#64748B",
        marginTop: 5,
        marginBottom: 24,
    },
    label: {
        fontSize: 14,
        fontWeight: "700",
        color: "#334155",
        marginBottom: 9,
    },
    labelRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 22,
    },
    counter: {
        fontSize: 11,
        color: "#94A3B8",
        marginBottom: 9,
    },
    input: {
        width: "100%",
        minHeight: 50,
        backgroundColor: "#F8FAFC",
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 14,
        color: "#0F172A",
        outlineStyle: "none",
    } as any,
    textArea: {
        height: 190,
        paddingTop: 14,
    },
    tip: {
        flexDirection: "row",
        alignItems: "flex-start",
        backgroundColor: "#EFF6FF",
        borderRadius: 10,
        padding: 13,
        marginTop: 18,
        gap: 9,
    },
    tipIcon: {
        fontSize: 17,
        color: "#2563EB",
    },
    tipText: {
        flex: 1,
        fontSize: 12,
        lineHeight: 19,
        color: "#475569",
    },
    button: {
        minHeight: 50,
        backgroundColor: "#2563EB",
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 24,
    },
    buttonPressed: {
        opacity: 0.85,
    },
    buttonText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "700",
    },
    cancelButton: {
        alignItems: "center",
        paddingVertical: 15,
        marginTop: 5,
    },
    cancelText: {
        color: "#64748B",
        fontSize: 13,
        fontWeight: "600",
    },
});
