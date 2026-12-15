import {appApi, toParams} from './api'
import api from '../utils/api'
import {completeExport} from '../utils'

const isFiltered = ({pallet_log_id, startDate}) => pallet_log_id !== 'all' || Boolean(startDate)

// Changes that touch wood records across pallets: refresh every wood list and total.
const ANY_WOOD_CHANGE = ['Wood', 'Pallet', 'Stats']

export const woodApi = appApi.injectEndpoints({
    endpoints: (build) => ({
        /**
         * A pallet's wood: {palletId, displayAll, page, pallet_log_id, startDate, endDate}.
         * With a log or date filter it uses the filter endpoint, as the Filter button did.
         */
        getPalletWood: build.query({
            query: ({palletId, displayAll, page, pallet_log_id, startDate, endDate}) => isFiltered({pallet_log_id, startDate})
                ? {url: '/pallet/woods/filter', params: toParams({palletId, pallet_log_id, startDate, endDate, page})}
                : {url: '/pallet/woods', params: toParams({pallet_log_id, date: 'null', palletId, displayAll, page})},
            providesTags: (result, error, args) => [
                {type: 'Wood', id: `PALLET-${args.palletId}`},
                ...(isFiltered(args) ? [{type: 'Wood', id: `FILTERED-${args.palletId}`}] : []),
            ],
        }),
        // The all-wood page.
        getAllWood: build.query({
            query: (page) => ({url: '/wood', params: {page}}),
            providesTags: [{type: 'Wood', id: 'ALL'}],
        }),

        /**
         * Save a new record: {palletId, formData}. Wood is entered quickly, one record
         * after another, so the saved record is added to the list and the pallet's totals
         * here, instead of reloading the whole list each time.
         */
        addWood: build.mutation({
            query: ({formData}) => ({url: '/wood', method: 'post', data: formData}),
            invalidatesTags: (result, error, {palletId}) => result ? [
                {type: 'Stats', id: String(palletId)},
                {type: 'Wood', id: `FILTERED-${palletId}`},
                {type: 'Wood', id: 'ALL'},
                {type: 'Wood', id: 'SUB_LOGS'},
                {type: 'Pallet', id: 'LIST'},
            ] : [],
            async onQueryStarted({palletId}, {dispatch, getState, queryFulfilled}) {
                let record
                try {
                    record = (await queryFulfilled).data
                } catch {
                    return // the form shows the error
                }
                for (const args of woodApi.util.selectCachedArgsForQuery(getState(), 'getPalletWood')) {
                    if (String(args.palletId) === String(palletId) && !isFiltered(args)) {
                        dispatch(woodApi.util.updateQueryData('getPalletWood', args, (draft) => {
                            draft.data.push(record)
                            if (draft.meta) {
                                draft.meta.total += 1
                                draft.meta.to += 1
                            }
                        }))
                    }
                }
                dispatch(woodApi.util.updateQueryData('getPallet', String(palletId), (pallet) => {
                    pallet.square_meter = Number(pallet.square_meter ?? 0) + Number(record.square_meter ?? 0)
                    pallet.total_sheets = Number(pallet.total_sheets ?? 0) + Number(record.sheets ?? 0)
                    pallet.wood_count = Number(pallet.wood_count ?? 0) + 1
                }))
            },
        }),
        updateWood: build.mutation({
            query: (formData) => ({url: `/wood/${formData.get('id')}`, method: 'post', data: formData}),
            invalidatesTags: ANY_WOOD_CHANGE,
        }),
        // One id, or several joined with commas.
        deleteWood: build.mutation({
            query: (ids) => ({url: `/wood/${ids}`, method: 'delete'}),
            invalidatesTags: ANY_WOOD_CHANGE,
        }),
        // Moving or relabelling wood can also create logs on the target pallet.
        moveWood: build.mutation({
            query: (formData) => ({url: '/woods/move', method: 'post', data: formData}),
            invalidatesTags: [...ANY_WOOD_CHANGE, 'Logs', 'Commons'],
        }),
        editWoodLog: build.mutation({
            query: (formData) => ({url: '/woods/edit-log', method: 'post', data: formData}),
            invalidatesTags: [...ANY_WOOD_CHANGE, 'Logs', 'Commons'],
        }),
        printLabel: build.mutation({
            query: (id) => ({url: `/wood/${id}/barcode`, method: 'post'}),
        }),
    }),
})

export const {
    useGetPalletWoodQuery,
    useGetAllWoodQuery,
    useAddWoodMutation,
    useUpdateWoodMutation,
    useDeleteWoodMutation,
    useMoveWoodMutation,
    useEditWoodLogMutation,
    usePrintLabelMutation,
} = woodApi

// The pallet report as Excel (download) or PDF (print). A file, so not kept in the store.
export const downloadPalletReport = (id, palletNumber, excel) =>
    api().get(`/pallet/${id}/report`, {params: {export: excel}, responseType: 'blob'})
        .then((res) => completeExport(res.data, `Rep${palletNumber}`))
