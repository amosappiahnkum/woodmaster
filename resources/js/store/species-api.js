import {appApi} from './api'

const LIST = {type: 'Species', id: 'LIST'}

export const speciesApi = appApi.injectEndpoints({
    endpoints: (build) => ({
        getSpecies: build.query({
            query: (page) => ({url: '/species', params: {page}}),
            providesTags: [LIST],
        }),
        // The forms take species from the shared lists ('Commons'): refresh those too.
        addSpecies: build.mutation({
            query: (values) => ({url: '/species', method: 'post', data: values}),
            invalidatesTags: [LIST, 'Commons'],
        }),
        updateSpecies: build.mutation({
            query: (values) => ({url: `/species/${values.id}`, method: 'post', data: {...values, _method: 'PUT'}}),
            invalidatesTags: [LIST, 'Commons', 'Pallet'],
        }),
    }),
})

export const {useGetSpeciesQuery, useAddSpeciesMutation, useUpdateSpeciesMutation} = speciesApi
