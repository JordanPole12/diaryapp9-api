import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Modal,
    Platform,
    Pressable,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import { useAppDispatch, useAppSelector } from "../../src/redux/hooks";
import {
    fetchDiaryById,
    updateDiary,
} from "../../src/features/diary/diarySlice";

type DialogKind =
    | "confirm"
    | "saving"
    | "success"
    | "error"
    | "validation"
    | "unsaved";

interface DialogState {
    kind: DialogKind;
    title: string;
    message: string;
}

interface FormValues {
    title: string;
    content: string;
    liked: boolean;
}

export default function EditScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const diaryId = Number(id);

    const dispatch = useAppDispatch();

    const {
        selectedDiary,
        fetching,
        updating,
        error,
    } = useAppSelector((state) => state.diary);

    const currentDiary =
        selectedDiary?.id === diaryId ? selectedDiary : null;

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [liked, setLiked] = useState(false);

    const [initialized, setInitialized] = useState(false);
    const [initialValues, setInitialValues] =
        useState<FormValues | null>(null);

    const [dialog, setDialog] = useState<DialogState | null>(null);

    useEffect(() => {
        if (Number.isInteger(diaryId) && diaryId > 0) {
            dispatch(fetchDiaryById(diaryId));
        }
    }, [dispatch, diaryId]);

    useEffect(() => {
        if (currentDiary && !initialized) {
            const values: FormValues = {
                title: currentDiary.title,
                content: currentDiary.content,
                liked: currentDiary.liked,
            };

            setTitle(values.title);
            setContent(values.content);
            setLiked(values.liked);
            setInitialValues(values);
            setInitialized(true);
        }
    }, [currentDiary, initialized]);

    const isDirty =
        initialValues !== null &&
        (
            title !== initialValues.title ||
            content !== initialValues.content ||
            liked !== initialValues.liked
        );

    const showDialog = (
        kind: DialogKind,
        title: string,
        message: string
    ) => {
        setDialog({ kind, title, message });
    };

    const handleRequestSave = () => {
        if (updating) return;

        if (title.trim().length < 3) {
            showDialog(
                "validation",
                "Judul belum valid",
                "Judul diary harus memiliki minimal 3 karakter."
            );
            return;
        }

        if (!content.trim()) {
            showDialog(
                "validation",
                "Isi diary masih kosong",
                "Silakan masukkan isi diary sebelum menyimpan."
            );
            return;
        }

        if (!isDirty) {
            showDialog(
                "validation",
                "Tidak ada perubahan",
                "Kamu belum mengubah informasi diary."
            );
            return;
        }

        showDialog(
            "confirm",
            "Simpan perubahan?",
            "Pastikan judul, isi diary, dan status favorit sudah sesuai."
        );
    };

    const performUpdate = async () => {
        if (updating) return;

        showDialog(
            "saving",
            "Menyimpan perubahan...",
            "Sedang mengirim perubahan diary ke server. Mohon tunggu."
        );

        try {
            await dispatch(
                updateDiary({
                    id: diaryId,
                    data: {
                        title: title.trim(),
                        content: content.trim(),
                        liked,
                    },
                })
            ).unwrap();

            showDialog(
                "success",
                "Berhasil diperbarui!",
                "Perubahan diary berhasil disimpan ke database."
            );
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : typeof err === "string"
                        ? err
                        : "Diary gagal diperbarui. Periksa koneksi API.";

            showDialog(
                "error",
                "Gagal menyimpan perubahan",
                message
            );
        }
    };

    const handleCancel = () => {
        if (updating) return;

        if (isDirty) {
            showDialog(
                "unsaved",
                "Perubahan belum disimpan",
                "Kamu sudah mengubah diary. Apakah yakin ingin keluar tanpa menyimpan?"
            );
            return;
        }

        router.back();
    };

    const handleDialogPrimary = () => {
        if (!dialog) return;

        switch (dialog.kind) {
            case "confirm":
                void performUpdate();
                break;

            case "success":
                setDialog(null);
                router.back();
                break;

            case "unsaved":
                setDialog(null);
                router.back();
                break;

            default:
                setDialog(null);
                break;
        }
    };

    const handleDialogSecondary = () => {
        if (updating) return;
        setDialog(null);
    };

    if (!Number.isInteger(diaryId) || diaryId <= 0) {
        return (
            <View style={styles.center}>
                <Text style={styles.error}>ID diary tidak valid.</Text>
                <Pressable
                    style={styles.secondaryButton}
                    onPress={() => router.back()}
                >
                    <Text style={styles.secondaryButtonText}>Kembali</Text>
                </Pressable>
            </View>
        );
    }

    if (fetching && !currentDiary) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#2563EB" />
                <Text style={styles.info}>Memuat diary...</Text>
            </View>
        );
    }

    if (!currentDiary || !initialized) {
        return (
            <View style={styles.center}>
                <Text style={styles.error}>
                    {error || "Diary tidak ditemukan."}
                </Text>

                <Pressable
                    style={styles.secondaryButton}
                    onPress={() => router.back()}
                >
                    <Text style={styles.secondaryButtonText}>Kembali</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
            <View style={styles.page}>
                <View style={styles.header}>
                    <Text style={styles.eyebrow}>DIARY MANAGEMENT</Text>
                    <Text style={styles.heading}>Edit Diary</Text>
                    <Text style={styles.subtitle}>
                        Perbarui cerita atau catatan harianmu.
                    </Text>
                </View>

                <View style={styles.form}>
                    <Text style={styles.label}>Judul Diary</Text>

                    <TextInput
                        style={styles.input}
                        value={title}
                        onChangeText={setTitle}
                        placeholder="Masukkan judul diary..."
                        placeholderTextColor="#94A3B8"
                        maxLength={255}
                        editable={!updating}
                    />

                    <Text style={styles.label}>Isi Diary</Text>

                    <TextInput
                        style={[styles.input, styles.textArea]}
                        value={content}
                        onChangeText={setContent}
                        placeholder="Masukkan isi diary..."
                        placeholderTextColor="#94A3B8"
                        multiline
                        textAlignVertical="top"
                        editable={!updating}
                    />

                    <View style={styles.favoriteRow}>
                        <View style={styles.favoriteInfo}>
                            <Text style={styles.favoriteTitle}>
                                Tandai sebagai Favorit
                            </Text>
                            <Text style={styles.favoriteSubtitle}>
                                Simpan diary ini di daftar favoritmu.
                            </Text>
                        </View>

                        <Switch
                            value={liked}
                            onValueChange={setLiked}
                            disabled={updating}
                            trackColor={{
                                false: "#CBD5E1",
                                true: "#93C5FD",
                            }}
                            thumbColor={liked ? "#2563EB" : "#F8FAFC"}
                        />
                    </View>

                    <Pressable
                        style={({ pressed }) => [
                            styles.button,
                            pressed && styles.buttonPressed,
                            updating && styles.disabled,
                        ]}
                        onPress={handleRequestSave}
                        disabled={updating}
                    >
                        {updating ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={styles.buttonText}>
                                Simpan Perubahan
                            </Text>
                        )}
                    </Pressable>

                    <Pressable
                        style={styles.cancelButton}
                        onPress={handleCancel}
                        disabled={updating}
                    >
                        <Text style={styles.cancelText}>Batal</Text>
                    </Pressable>
                </View>
            </View>

            <Modal
                visible={dialog !== null}
                transparent
                animationType="fade"
                statusBarTranslucent
                onRequestClose={handleDialogSecondary}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>
                        <View
                            style={[
                                styles.modalIcon,
                                dialog?.kind === "success" && styles.successIcon,
                                dialog?.kind === "error" && styles.errorIcon,
                                dialog?.kind === "saving" && styles.savingIcon,
                            ]}
                        >
                            {dialog?.kind === "saving" ? (
                                <ActivityIndicator
                                    size="large"
                                    color="#2563EB"
                                />
                            ) : (
                                <Text style={styles.modalIconText}>
                                    {dialog?.kind === "success"
                                        ? "✓"
                                        : dialog?.kind === "error"
                                            ? "!"
                                            : dialog?.kind === "unsaved"
                                                ? "?"
                                                : dialog?.kind === "validation"
                                                    ? "!"
                                                    : "↗"}
                                </Text>
                            )}
                        </View>

                        <Text style={styles.modalTitle}>
                            {dialog?.title}
                        </Text>

                        <Text style={styles.modalMessage}>
                            {dialog?.message}
                        </Text>

                        {dialog?.kind === "saving" ? (
                            <Text style={styles.savingCaption}>
                                Mohon jangan tutup halaman ini.
                            </Text>
                        ) : dialog?.kind === "confirm" ? (
                            <View style={styles.modalActions}>
                                <Pressable
                                    style={styles.modalSecondary}
                                    onPress={handleDialogSecondary}
                                >
                                    <Text style={styles.modalSecondaryText}>
                                        Batal
                                    </Text>
                                </Pressable>

                                <Pressable
                                    style={styles.modalPrimary}
                                    onPress={handleDialogPrimary}
                                >
                                    <Text style={styles.modalPrimaryText}>
                                        Ya, Simpan
                                    </Text>
                                </Pressable>
                            </View>
                        ) : dialog?.kind === "unsaved" ? (
                            <View style={styles.modalActions}>
                                <Pressable
                                    style={styles.modalSecondary}
                                    onPress={handleDialogSecondary}
                                >
                                    <Text style={styles.modalSecondaryText}>
                                        Tetap Edit
                                    </Text>
                                </Pressable>

                                <Pressable
                                    style={styles.modalDanger}
                                    onPress={handleDialogPrimary}
                                >
                                    <Text style={styles.modalPrimaryText}>
                                        Keluar
                                    </Text>
                                </Pressable>
                            </View>
                        ) : (
                            <Pressable
                                style={styles.modalPrimaryFull}
                                onPress={handleDialogPrimary}
                            >
                                <Text style={styles.modalPrimaryText}>
                                    {dialog?.kind === "success"
                                        ? "Kembali ke Diary"
                                        : "Mengerti"}
                                </Text>
                            </Pressable>
                        )}
                    </View>
                </View>
            </Modal>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F1F5F9",
    },
    page: {
        width: "100%",
        maxWidth: 1000,
        alignSelf: "center",
        paddingHorizontal: 24,
        paddingVertical: 24,
    },
    header: {
        marginBottom: 28,
    },
    eyebrow: {
        fontSize: 11,
        fontWeight: "800",
        letterSpacing: 1.5,
        color: "#2563EB",
        marginBottom: 8,
    },
    heading: {
        fontSize: 30,
        fontWeight: "800",
        color: "#0F172A",
    },
    subtitle: {
        marginTop: 6,
        fontSize: 14,
        color: "#64748B",
    },
    form: {
        width: "100%",
    },
    label: {
        marginTop: 18,
        marginBottom: 9,
        fontSize: 14,
        fontWeight: "700",
        color: "#334155",
    },
    input: {
        width: "100%",
        minHeight: 54,
        backgroundColor: "#FFFFFF",
        borderWidth: 1,
        borderColor: "#CBD5E1",
        borderRadius: 11,
        padding: 15,
        fontSize: 15,
        color: "#0F172A",
        outlineStyle: "none",
    } as any,
    textArea: {
        height: 190,
        textAlignVertical: "top",
    },
    favoriteRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 18,
        marginTop: 8,
    },
    favoriteInfo: {
        flex: 1,
    },
    favoriteTitle: {
        fontSize: 14,
        fontWeight: "700",
        color: "#334155",
    },
    favoriteSubtitle: {
        fontSize: 12,
        color: "#94A3B8",
        marginTop: 5,
    },
    button: {
        minHeight: 54,
        marginTop: 22,
        backgroundColor: "#2563EB",
        borderRadius: 11,
        padding: 16,
        alignItems: "center",
        justifyContent: "center",
    },
    buttonPressed: {
        opacity: 0.85,
    },
    disabled: {
        opacity: 0.6,
    },
    buttonText: {
        color: "#FFFFFF",
        fontSize: 15,
        fontWeight: "800",
    },
    cancelButton: {
        marginTop: 10,
        padding: 15,
        alignItems: "center",
    },
    cancelText: {
        color: "#64748B",
        fontWeight: "700",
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
    secondaryButton: {
        marginTop: 20,
        padding: 14,
        backgroundColor: "#E2E8F0",
        borderRadius: 10,
    },
    secondaryButtonText: {
        color: "#334155",
        fontWeight: "700",
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: "rgba(15, 23, 42, 0.55)",
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
    },
    modalCard: {
        width: "100%",
        maxWidth: 420,
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 26,
        alignItems: "center",
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.18,
        shadowRadius: 24,
        elevation: 12,
    },
    modalIcon: {
        width: 58,
        height: 58,
        borderRadius: 29,
        backgroundColor: "#DBEAFE",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 18,
    },
    successIcon: {
        backgroundColor: "#DCFCE7",
    },
    errorIcon: {
        backgroundColor: "#FEE2E2",
    },
    savingIcon: {
        backgroundColor: "#EFF6FF",
    },
    modalIconText: {
        fontSize: 29,
        fontWeight: "800",
        color: "#2563EB",
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: "800",
        color: "#0F172A",
        textAlign: "center",
    },
    modalMessage: {
        fontSize: 14,
        lineHeight: 22,
        color: "#64748B",
        textAlign: "center",
        marginTop: 10,
    },
    savingCaption: {
        fontSize: 12,
        color: "#94A3B8",
        marginTop: 16,
    },
    modalActions: {
        width: "100%",
        flexDirection: "row",
        gap: 10,
        marginTop: 24,
    },
    modalSecondary: {
        flex: 1,
        minHeight: 48,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#F1F5F9",
        borderRadius: 10,
    },
    modalSecondaryText: {
        fontSize: 13,
        fontWeight: "700",
        color: "#475569",
    },
    modalPrimary: {
        flex: 1,
        minHeight: 48,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#2563EB",
        borderRadius: 10,
    },
    modalDanger: {
        flex: 1,
        minHeight: 48,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#DC2626",
        borderRadius: 10,
    },
    modalPrimaryFull: {
        width: "100%",
        minHeight: 48,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#2563EB",
        borderRadius: 10,
        marginTop: 24,
    },
    modalPrimaryText: {
        fontSize: 13,
        fontWeight: "800",
        color: "#FFFFFF",
    },
});
