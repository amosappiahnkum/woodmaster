import axios from 'axios'
import {appApi} from './api'

const noUser = {user: {name: ''}, roles: [], permissions: []}

export const sessionApi = appApi.injectEndpoints({
    endpoints: (build) => ({
        // The logged-in user, their roles and permissions. (The server ignores the id.)
        getMe: build.query({
            query: () => ({url: '/user/me/roles/active'}),
            providesTags: ['Me'],
        }),
        // Species, qualities and log numbers for the forms, and the home page counts.
        getCommons: build.query({
            query: () => ({url: '/commons'}),
            providesTags: ['Commons'],
        }),
    }),
})

export const {useGetMeQuery, useGetCommonsQuery} = sessionApi

// The logged-in user, from the copy loaded at start-up (no extra request).
export const useMe = () => useGetMeQuery().data ?? noUser

// Whether the logged-in user has a permission (e.g. 'add-pallet').
export const useCan = (permission) => useMe().permissions.includes(permission)

export const useCommons = () => {
    const {data, ...rest} = useGetCommonsQuery()
    return {
        species: data?.species ?? [],
        qualities: data?.qualities ?? [],
        logNumbers: data?.logNumbers ?? [],
        counts: data?.counts ?? {},
        ...rest,
    }
}

export const logout = () => axios.post('/logout')
