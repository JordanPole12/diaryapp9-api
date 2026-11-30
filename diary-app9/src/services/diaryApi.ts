const API_URL = process.env.EXPO_PUBLIC_API_URL;

export interface Diary {
    id: number;
    title: string;
    content: string;
    liked: boolean;
    created_at: string;
    updated_at: string;
}

export interface DiaryInput {
    title: string;
    content: string;
    liked?: boolean;
}

interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

function normalizeDiary(diary: any): Diary {
    return {
        ...diary,
        id: Number(diary.id),
        title: String(diary.title ?? ""),
        content: String(diary.content ?? ""),
        liked:
            diary.liked === true ||
            diary.liked === 1 ||
            diary.liked === "1",
        created_at: String(diary.created_at ?? ""),
        updated_at: String(diary.updated_at ?? ""),
    };
}

async function request<T>(
    endpoint: string,
    options: RequestInit = {}
): Promise<T> {
    if (!API_URL) {
        throw new Error(
            "EXPO_PUBLIC_API_URL belum dikonfigurasi pada file .env"
        );
    }

    const baseUrl = API_URL.replace(/\/+$/, "");

    let response: Response;

    try {
        response = await fetch(`${baseUrl}${endpoint}`, {
            ...options,
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
                ...options.headers,
            },
        });
    } catch {
        throw new Error(
            "Tidak dapat menghubungi server. Periksa koneksi dan alamat API."
        );
    }

    const responseText = await response.text();

    let result: any = {};

    if (responseText.trim()) {
        try {
            result = JSON.parse(responseText);
        } catch {
            throw new Error(
                `Server memberikan respons bukan JSON (HTTP ${response.status}).`
            );
        }
    }

    if (!response.ok || result.success === false) {
        throw new Error(
            result.message ||
            `Permintaan gagal dengan HTTP ${response.status}.`
        );
    }

    return result as T;
}

export const diaryApi = {
    getAll: async (): Promise<Diary[]> => {
        const result = await request<ApiResponse<any[]>>("/diaries");

        if (!Array.isArray(result.data)) {
            throw new Error("Format data diary dari server tidak valid.");
        }

        return result.data.map(normalizeDiary);
    },

    getById: async (id: number): Promise<Diary> => {
        const result = await request<ApiResponse<any>>(`/diaries/${id}`);

        if (!result.data) {
            throw new Error("Data diary tidak ditemukan.");
        }

        return normalizeDiary(result.data);
    },

    create: async (data: DiaryInput): Promise<Diary> => {
        const result = await request<ApiResponse<any>>("/diaries", {
            method: "POST",
            body: JSON.stringify(data),
        });

        if (!result.data) {
            throw new Error("Server tidak mengembalikan diary yang dibuat.");
        }

        return normalizeDiary(result.data);
    },

    update: async (
        id: number,
        data: DiaryInput
    ): Promise<Diary> => {
        const result = await request<ApiResponse<any>>(`/diaries/${id}`, {
            method: "PUT",
            body: JSON.stringify(data),
        });

        if (!result.data) {
            throw new Error("Server tidak mengembalikan diary yang diperbarui.");
        }

        return normalizeDiary(result.data);
    },

    delete: async (id: number): Promise<void> => {
        await request<ApiResponse<null>>(`/diaries/${id}`, {
            method: "DELETE",
        });
    },
};
