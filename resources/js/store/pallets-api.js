import {appApi, toParams} from './api'

const palletTag = (id) => ({type: 'Pallet', id: String(id)})
const LIST = {type: 'Pallet', id: 'LIST'}

export const palletsApi = appApi.injectEndpoints({
    endpoints: (build) => ({
        // The pallet list: filter values plus page.
        getPallets: build.query({
            query: (args) => ({url: '/pallets', params: toParams(args)}),
            providesTags: [LIST],
        }),
        getPallet: build.query({
            query: (id) => ({url: `/pallets/${id}`}),
            providesTags: (result, error, id) => [palletTag(id)],
        }),
        getPalletLogs: build.query({
            query: (id) => ({url: `/pallet/${id}/logs`}),
            providesTags: (result, error, id) => [{type: 'Logs', id: String(id)}],
        }),
        // Sub logs of one log (the Move dialog). New wood can add sub logs.
        getPalletSubLogs: build.query({
            query: (logId) => ({url: `/pallet-log/${logId}/sub-logs`}),
            providesTags: [{type: 'Wood', id: 'SUB_LOGS'}],
        }),
        getPalletStats: build.query({
            query: (id) => ({url: `/pallet/${id}/stats`}),
            providesTags: (result, error, id) => [{type: 'Stats', id: String(id)}],
        }),
        // Search box in the Move dialog: nothing to keep once the dialog closes.
        searchPallets: build.query({
            query: (text) => ({url: `/pallet/search/${encodeURIComponent(text)}`}),
            keepUnusedDataFor: 0,
        }),

        addPallet: build.mutation({
            query: (values) => ({url: '/pallets', method: 'post', data: values}),
            invalidatesTags: [LIST, 'Commons'],
        }),
        updatePallet: build.mutation({
            query: (values) => ({url: `/pallets/${values.id}`, method: 'post', data: {...values, _method: 'PUT'}}),
            invalidatesTags: (result, error, {id}) => [palletTag(id), LIST, {type: 'Logs', id: String(id)}, 'Commons'],
        }),
        deletePallet: build.mutation({
            query: (id) => ({url: `/pallets/${id}`, method: 'delete'}),
            invalidatesTags: [LIST, 'Commons'],
        }),
        // Deletes the log and its wood: the pallet's totals, logs, stats and wood change.
        deletePalletLog: build.mutation({
            query: (values) => ({url: '/pallet/logs/delete', method: 'post', data: values}),
            invalidatesTags: (result, error, {palletId}) => [
                palletTag(palletId), LIST, {type: 'Logs', id: String(palletId)},
                {type: 'Stats', id: String(palletId)}, 'Wood', 'Commons',
            ],
        }),
    }),
})

export const {
    useGetPalletsQuery,
    useGetPalletQuery,
    useGetPalletLogsQuery,
    useLazyGetPalletSubLogsQuery,
    useGetPalletStatsQuery,
    useLazySearchPalletsQuery,
    useAddPalletMutation,
    useUpdatePalletMutation,
    useDeletePalletMutation,
    useDeletePalletLogMutation,
} = palletsApi
