import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { diaryApi } from "../../services/diaryApi";
import type { Diary, DiaryInput } from "../../services/diaryApi";

interface DiaryState {
    diaries: Diary[];
    selectedDiary: Diary | null;

    loading: boolean;
    fetching: boolean;
    creating: boolean;
    updating: boolean;
    deleting: boolean;

    error: string | null;
}

const initialState: DiaryState = {
    diaries: [],
    selectedDiary: null,

    loading: false,
    fetching: false,
    creating: false,
    updating: false,
    deleting: false,

    error: null,
};

export const fetchDiaries = createAsyncThunk(
    "diary/fetchDiaries",
    async () => {
        return await diaryApi.getAll();
    }
);

export const fetchDiaryById = createAsyncThunk(
    "diary/fetchDiaryById",
    async (id: number) => {
        return await diaryApi.getById(id);
    }
);

export const createDiary = createAsyncThunk(
    "diary/createDiary",
    async (data: DiaryInput) => {
        return await diaryApi.create(data);
    }
);

export const updateDiary = createAsyncThunk(
    "diary/updateDiary",
    async (payload: { id: number; data: DiaryInput }) => {
        return await diaryApi.update(payload.id, payload.data);
    }
);

export const deleteDiary = createAsyncThunk(
    "diary/deleteDiary",
    async (id: number) => {
        await diaryApi.delete(id);
        return id;
    }
);

const diarySlice = createSlice({
    name: "diary",
    initialState,

    reducers: {
        clearSelectedDiary: (state) => {
            state.selectedDiary = null;
        },

        clearDiaryError: (state) => {
            state.error = null;
        },

        toggleDiaryFavorite: (state, action) => {
            const diary = state.diaries.find(
                (item) => item.id === action.payload
            );

            if (diary) {
                diary.liked = !diary.liked;
            }

            if (
                state.selectedDiary &&
                state.selectedDiary.id === action.payload
            ) {
                state.selectedDiary.liked = !state.selectedDiary.liked;
            }
        },
    },

    extraReducers: (builder) => {
        builder
            // FETCH ALL
            .addCase(fetchDiaries.pending, (state) => {
                state.fetching = true;
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchDiaries.fulfilled, (state, action) => {
                state.fetching = false;
                state.loading = false;
                state.diaries = action.payload;
            })
            .addCase(fetchDiaries.rejected, (state, action) => {
                state.fetching = false;
                state.loading = false;
                state.error =
                    action.error.message || "Gagal mengambil diary.";
            })

            // FETCH DETAIL
            .addCase(fetchDiaryById.pending, (state) => {
                state.fetching = true;
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchDiaryById.fulfilled, (state, action) => {
                state.fetching = false;
                state.loading = false;
                state.selectedDiary = action.payload;

                const index = state.diaries.findIndex(
                    (item) => item.id === action.payload.id
                );

                if (index !== -1) {
                    state.diaries[index] = action.payload;
                }
            })
            .addCase(fetchDiaryById.rejected, (state, action) => {
                state.fetching = false;
                state.loading = false;
                state.error =
                    action.error.message || "Gagal mengambil detail diary.";
            })

            // CREATE
            .addCase(createDiary.pending, (state) => {
                state.creating = true;
                state.error = null;
            })
            .addCase(createDiary.fulfilled, (state, action) => {
                state.creating = false;
                state.diaries.unshift(action.payload);
            })
            .addCase(createDiary.rejected, (state, action) => {
                state.creating = false;
                state.error =
                    action.error.message || "Gagal menambahkan diary.";
            })

            // UPDATE
            .addCase(updateDiary.pending, (state) => {
                state.updating = true;
                state.error = null;
            })
            .addCase(updateDiary.fulfilled, (state, action) => {
                state.updating = false;

                const updatedDiary = action.payload;

                const index = state.diaries.findIndex(
                    (item) => item.id === updatedDiary.id
                );

                if (index !== -1) {
                    state.diaries[index] = updatedDiary;
                }

                if (state.selectedDiary?.id === updatedDiary.id) {
                    state.selectedDiary = updatedDiary;
                }
            })
            .addCase(updateDiary.rejected, (state, action) => {
                state.updating = false;
                state.error =
                    action.error.message || "Gagal memperbarui diary.";
            })

            // DELETE
            .addCase(deleteDiary.pending, (state) => {
                state.deleting = true;
                state.error = null;
            })
            .addCase(deleteDiary.fulfilled, (state, action) => {
                state.deleting = false;

                state.diaries = state.diaries.filter(
                    (item) => item.id !== action.payload
                );

                if (state.selectedDiary?.id === action.payload) {
                    state.selectedDiary = null;
                }
            })
            .addCase(deleteDiary.rejected, (state, action) => {
                state.deleting = false;
                state.error =
                    action.error.message || "Gagal menghapus diary.";
            });
    },
});

export const {
    clearSelectedDiary,
    clearDiaryError,
    toggleDiaryFavorite,
} = diarySlice.actions;

export default diarySlice.reducer;
