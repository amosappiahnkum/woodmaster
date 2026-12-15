import {createApi} from '@reduxjs/toolkit/query/react'
import api from '../utils/api'

/**
 * Every request goes through the app's axios client (it sends the user back to the
 * login page when the session has ended). Errors come back as {status, data}.
 */
const axiosBaseQuery = async ({url, method = 'get', data, params, responseType}) => {
    try {
        const res = await api().request({url, method, data, params, responseType})
        return {data: res.data}
    } catch (error) {
        return {error: {status: error.response?.status ?? 'NETWORK', data: error.response?.data}}
    }
}

// The query string the server has always received (null and 'all' are sent as text).
export const toParams = (values) => new URLSearchParams(
    Object.entries(values).filter(([, value]) => value !== undefined)
)

/**
 * Loaded data is kept in memory only (never in the browser's storage). Screens reload
 * it from the server when they open (see `fresh`), showing the copy they have while the
 * new one arrives. After a change, the tags below say which data is out of date, and
 * open screens reload just that.
 */
export const appApi = createApi({
    reducerPath: 'api',
    baseQuery: axiosBaseQuery,
    tagTypes: ['Me', 'Commons', 'Pallet', 'Logs', 'Stats', 'Wood', 'Species'],
    endpoints: () => ({}),
})

// For a screen's own data: reload it from the server every time the screen opens,
// unless it was loaded in the last few seconds (e.g. at start-up, a moment ago).
export const fresh = {refetchOnMountOrArgChange: 3}

/**
 * The message to show for a failed request. Only messages the app writes for users
 * (validation, "not found", printer problems) are shown as they are. Server and
 * database errors become a plain message; the details are in the server's log.
 */
export const errorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
    const status = error?.status ?? error?.response?.status
    const data = error?.data ?? error?.response?.data

    if (status === 'NETWORK') {
        return 'Cannot reach the server. Check the network connection.'
    }
    if (status === 404) {
        // Laravel's text names the database model ("No query results for model ...").
        return 'Not found. It may have been deleted; refresh the page.'
    }
    // 4xx: the request was refused (validation and the like). 503: the printer's own
    // messages ("Cannot reach the printer ..."). Anything else is a server fault.
    if (typeof status === 'number' && ((status >= 400 && status < 500) || status === 503)) {
        const firstFieldError = data?.errors && Object.values(data.errors)[0]?.[0]
        const message = firstFieldError ?? data?.message
        if (typeof message === 'string' && message && !/SQLSTATE|Exception|Stack trace/i.test(message)) {
            return message
        }
    }
    return fallback
}
