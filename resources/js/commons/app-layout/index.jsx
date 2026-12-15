import {Spin} from 'antd'
import PropTypes from 'prop-types'
import {useGetCommonsQuery, useGetMeQuery} from '../../store/session-api'
import LoadError from '../load-error'
import ErrorBoundary from '../error-boundary'
import AppSidebar from './app-sidebar'

/**
 * Loads who is logged in and the lists the forms use (species, qualities, ...), both at
 * once, then shows the app. Pages load their own data.
 */
export default function AppLayout({children}) {
    const me = useGetMeQuery()
    const commons = useGetCommonsQuery()
    const failed = me.isError ? me : commons.isError ? commons : null

    if (failed) {
        return (
            <div className={'mx-auto mt-16 max-w-xl px-4'}>
                <LoadError what={'the app'} error={failed.error} retrying={failed.isFetching}
                           onRetry={() => {
                               me.isError && me.refetch()
                               commons.isError && commons.refetch()
                           }}/>
            </div>
        )
    }

    if (me.isLoading || commons.isLoading) {
        return <div className={'grid h-screen place-items-center'}><Spin/></div>
    }

    return (
        <div className={'min-h-screen md:flex'}>
            <AppSidebar/>
            <main className={'min-w-0 flex-1 px-4 pt-5 pb-12 md:px-8 md:pt-7'}>
                <div className={'mx-auto max-w-[1440px]'}>
                    {/* A page that fails to draw keeps the menu usable. */}
                    <ErrorBoundary>{children}</ErrorBoundary>
                </div>
            </main>
        </div>
    )
}

AppLayout.propTypes = {
    children: PropTypes.any,
}
