import { useEffect } from "react";
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    RefreshControl,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { router } from "expo-router";

import { useAppDispatch, useAppSelector } from "../../src/redux/hooks";
import { fetchDiaries } from "../../src/features/diary/diarySlice";

export default function FavoritesScreen() {
    const dispatch = useAppDispatch();

    const { diaries, loading, error } = useAppSelector(
        (state) => state.diary
    );

    const favorites = diaries.filter(
        (diary) => Boolean(diary.liked)
    );

    useEffect(() => {
        dispatch(fetchDiaries());
    }, [dispatch]);

    const handleRefresh = () => {
        dispatch(fetchDiaries());
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.heading}>Favorites</Text>
                <Text style={styles.subtitle}>
                    Diary yang kamu tandai sebagai favorit.
                </Text>
            </View>

            {loading && diaries.length === 0 ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" color="#2563EB" />
                    <Text style={styles.info}>Memuat favorit...</Text>
                </View>
            ) : error ? (
                <View style={styles.center}>
                    <Text style={styles.error}>Gagal memuat favorit</Text>
                    <Text style={styles.info}>{error}</Text>
                    <Pressable
                        style={styles.retryButton}
                        onPress={handleRefresh}
                    >
                        <Text style={styles.buttonText}>Coba Lagi</Text>
                    </Pressable>
                </View>
            ) : (
                <FlatList
                    data={favorites}
                    keyExtractor={(item) => item.id.toString()}
                    refreshControl={
                        <RefreshControl
                            refreshing={loading}
                            onRefresh={handleRefresh}
                        />
                    }
                    contentContainerStyle={
                        favorites.length === 0
                            ? styles.emptyContainer
                            : styles.list
                    }
                    ListEmptyComponent={
                        <View style={styles.center}>
                            <Text style={styles.emptyTitle}>
                                Belum Ada Favorit
                            </Text>
                            <Text style={styles.info}>
                                Diary yang kamu sukai akan muncul di sini.
                            </Text>
                        </View>
                    }
                    renderItem={({ item }) => (
                        <Pressable
                            style={styles.card}
                            onPress={() =>
                                router.push(`/detail/${item.id}`)
                            }
                        >
                            <View style={styles.cardHeader}>
                                <Text style={styles.cardTitle}>
                                    {item.title}
                                </Text>
                                <Text style={styles.favorite}>♥</Text>
                            </View>

                            <Text
                                style={styles.cardContent}
                                numberOfLines={3}
                            >
                                {item.content}
                            </Text>

                            <Text style={styles.cardDate}>
                                {new Date(item.created_at).toLocaleDateString(
                                    "id-ID",
                                    {
                                        day: "numeric",
                                        month: "long",
                                        year: "numeric",
                                    }
                                )}
                            </Text>
                        </Pressable>
                    )}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 18,
    },
    heading: {
        fontSize: 28,
        fontWeight: "bold",
        color: "#0F172A",
    },
    subtitle: {
        marginTop: 5,
        fontSize: 14,
        color: "#64748B",
    },
    list: {
        paddingHorizontal: 20,
        paddingBottom: 24,
    },
    emptyContainer: {
        flexGrow: 1,
        justifyContent: "center",
        padding: 20,
    },
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: "bold",
        color: "#0F172A",
    },
    info: {
        marginTop: 8,
        color: "#64748B",
        textAlign: "center",
    },
    error: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#DC2626",
    },
    retryButton: {
        marginTop: 16,
        backgroundColor: "#2563EB",
        paddingHorizontal: 22,
        paddingVertical: 11,
        borderRadius: 8,
    },
    buttonText: {
        color: "#FFFFFF",
        fontWeight: "bold",
    },
    card: {
        backgroundColor: "#FFFFFF",
        padding: 16,
        marginBottom: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
    },
    cardTitle: {
        flex: 1,
        fontSize: 17,
        fontWeight: "bold",
        color: "#0F172A",
    },
    favorite: {
        fontSize: 22,
        color: "#E11D48",
        marginLeft: 10,
    },
    cardContent: {
        marginTop: 9,
        color: "#475569",
        lineHeight: 21,
    },
    cardDate: {
        marginTop: 12,
        fontSize: 12,
        color: "#94A3B8",
    },
});
