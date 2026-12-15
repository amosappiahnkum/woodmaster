import {configureStore, createSlice} from '@reduxjs/toolkit'
import {appApi} from './api'

/**
 * The pallet list's filter, so it is still set when you come back from a pallet.
 * In memory only: a page reload starts with no filter.
 */
export const emptyPalletFilter = {
    pallet_number: '',
    log_number: 'all',
    species_id: 'all',
    quality_id: 'all',
    thickness: 'all',
    startDate: null,
    endDate: null,
}

const palletFilter = createSlice({
    name: 'palletFilter',
    initialState: emptyPalletFilter,
    reducers: {
        setPalletFilter: (state, {payload}) => payload,
    },
})

export const {setPalletFilter} = palletFilter.actions

export const store = configureStore({
    reducer: {
        [appApi.reducerPath]: appApi.reducer,
        palletFilter: palletFilter.reducer,
    },
    middleware: (getDefault) => getDefault({
        // Wood is sent as FormData, which is not plain data: fine here, it is not stored.
        serializableCheck: {ignoredActionPaths: ['meta.arg', 'meta.baseQueryMeta', 'payload']},
    }).concat(appApi.middleware),
})
