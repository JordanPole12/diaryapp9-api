import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import { useAppDispatch, useAppSelector } from "../../src/redux/hooks";
import {
    deleteDiary,
    fetchDiaryById,
} from "../../src/features/diary/diarySlice";
import FeedbackModal, {
    type FeedbackModalType,
} from "../../src/components/FeedbackModal";

export default function DetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const diaryId = Number(id);

    const dispatch = useAppDispatch();
    const deletingRef = useRef(false);

    const {
        selectedDiary,
        fetching,
        deleting,
        error,
    } = useAppSelector((state) => state.diary);

    const currentDiary =
        selectedDiary?.id === diaryId ? selectedDiary : null;

    const [modalVisible, setModalVisible] = useState(false);
    const [modalType, setModalType] =
        useState<FeedbackModalType>("confirm");
    const [modalTitle, setModalTitle] = useState("");
    const [modalMessage, setModalMessage] = useState("");

    useEffect(() => {
        if (Number.isInteger(diaryId) && diaryId > 0) {
            dispatch(fetchDiaryById(diaryId));
        }
    }, [dispatch, diaryId]);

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

    const handleDelete = () => {
        if (!currentDiary || deleting || deletingRef.current) return;

        showModal(
            "confirm",
            "Hapus diary?",
            `Diary "${currentDiary.title}" akan dihapus secara permanen. Tindakan ini tidak dapat dibatalkan.`
        );
    };

    const performDelete = async () => {
        if (deletingRef.current || deleting) return;

        deletingRef.current = true;

        showModal(
            "loading",
            "Menghapus diary...",
            "Mohon tunggu. Kami sedang menghapus catatanmu."
        );

        try {
            await dispatch(deleteDiary(diaryId)).unwrap();

            showModal(
                "success",
                "Diary berhasil dihapus!",
                "Catatan tersebut sudah dihapus dari buku harianmu."
            );
        } catch (err) {
            const message =
                typeof err === "string"
                    ? err
                    : err instanceof Error
                        ? err.message
                        : "Diary gagal dihapus. Silakan coba kembali.";

            showModal("error", "Gagal menghapus diary", message);
        } finally {
            deletingRef.current = false;
        }
    };

    if (!Number.isInteger(diaryId) || diaryId <= 0) {
        return (
            <View style={styles.center}>
                <Text style={styles.error}>ID diary tidak valid.</Text>
                <Pressable
                    style={styles.button}
                    onPress={() => router.back()}
                >
                    <Text style={styles.buttonText}>Kembali</Text>
                </Pressable>
            </View>
        );
    }

    if (fetching && !currentDiary) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#2563EB" />
                <Text style={styles.info}>Memuat detail diary...</Text>
            </View>
        );
    }

    if (error || !currentDiary) {
        return (
            <View style={styles.center}>
                <Text style={styles.error}>
                    {error || "Diary tidak ditemukan."}
                </Text>

                <Pressable
                    style={styles.button}
                    onPress={() => router.back()}
                >
                    <Text style={styles.buttonText}>Kembali</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <View style={styles.screen}>
            <ScrollView
                style={styles.container}
                contentContainerStyle={styles.scrollContent}
            >
                <View style={styles.content}>
                    <View style={styles.header}>
                        <Text style={styles.eyebrow}>DETAIL CATATAN</Text>

                        <Text style={styles.title}>
                            {currentDiary.title}
                        </Text>

                        <Text style={styles.date}>
                            Dibuat pada:{" "}
                            {currentDiary.created_at
                                ? new Date(currentDiary.created_at).toLocaleString(
                                    "id-ID"
                                )
                                : "-"}
                        </Text>

                        <View style={styles.favoriteBadge}>
                            <Text style={styles.favorite}>
                                {currentDiary.liked
                                    ? "♥ Favorit"
                                    : "♡ Bukan Favorit"}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.separator} />

                    <Text style={styles.diaryContent}>
                        {currentDiary.content}
                    </Text>

                    <View style={styles.actions}>
                        <Pressable
                            style={({ pressed }) => [
                                styles.editButton,
                                pressed && styles.pressed,
                            ]}
                            onPress={() =>
                                router.push(`/edit/${currentDiary.id}`)
                            }
                            disabled={deleting}
                        >
                            <Text style={styles.buttonText}>
                                ✎  Edit Diary
                            </Text>
                        </Pressable>

                        <Pressable
                            style={({ pressed }) => [
                                styles.deleteButton,
                                pressed && styles.pressed,
                                deleting && styles.disabled,
                            ]}
                            onPress={handleDelete}
                            disabled={deleting}
                        >
                            <Text style={styles.buttonText}>
                                Hapus Diary
                            </Text>
                        </Pressable>

                        <Pressable
                            style={styles.backButton}
                            onPress={() => router.back()}
                            disabled={deleting}
                        >
                            <Text style={styles.backText}>Kembali</Text>
                        </Pressable>
                    </View>
                </View>
            </ScrollView>

            <FeedbackModal
                visible={modalVisible}
                type={modalType}
                title={modalTitle}
                message={modalMessage}
                confirmLabel="Ya, Hapus"
                cancelLabel="Batal"
                onCancel={() => setModalVisible(false)}
                onConfirm={() => {
                    if (modalType === "confirm") {
                        void performDelete();
                    } else if (modalType === "success") {
                        setModalVisible(false);
                        router.replace("/(tabs)");
                    } else {
                        setModalVisible(false);
                    }
                }}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: "#F1F5F9",
    },
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        padding: 20,
    },
    content: {
        width: "100%",
        maxWidth: 760,
        alignSelf: "center",
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 28,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    header: {
        marginBottom: 8,
    },
    eyebrow: {
        fontSize: 11,
        fontWeight: "800",
        letterSpacing: 1.5,
        color: "#2563EB",
        marginBottom: 12,
    },
    title: {
        fontSize: 28,
        fontWeight: "800",
        color: "#0F172A",
        lineHeight: 36,
    },
    date: {
        marginTop: 12,
        fontSize: 13,
        color: "#64748B",
        lineHeight: 20,
    },
    favoriteBadge: {
        alignSelf: "flex-start",
        marginTop: 16,
        paddingHorizontal: 12,
        paddingVertical: 8,
        backgroundColor: "#FFF1F2",
        borderRadius: 20,
    },
    favorite: {
        fontSize: 13,
        fontWeight: "700",
        color: "#E11D48",
    },
    separator: {
        height: 1,
        backgroundColor: "#E2E8F0",
        marginVertical: 24,
    },
    diaryContent: {
        fontSize: 16,
        lineHeight: 28,
        color: "#334155",
    },
    actions: {
        marginTop: 32,
        gap: 12,
    },
    editButton: {
        minHeight: 50,
        backgroundColor: "#2563EB",
        padding: 15,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
    },
    deleteButton: {
        minHeight: 50,
        backgroundColor: "#DC2626",
        padding: 15,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
    },
    backButton: {
        alignItems: "center",
        padding: 14,
    },
    backText: {
        color: "#64748B",
        fontWeight: "700",
    },
    pressed: {
        opacity: 0.8,
    },
    disabled: {
        opacity: 0.6,
    },
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
        backgroundColor: "#F8FAFC",
    },
    info: {
        marginTop: 10,
        color: "#64748B",
    },
    error: {
        color: "#DC2626",
        fontSize: 16,
        textAlign: "center",
    },
    button: {
        marginTop: 20,
        backgroundColor: "#2563EB",
        padding: 14,
        borderRadius: 8,
    },
    buttonText: {
        color: "#FFFFFF",
        fontWeight: "bold",
    },
});
