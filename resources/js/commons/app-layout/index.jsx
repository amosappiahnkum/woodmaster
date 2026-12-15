import {Spin} from 'antd'
import PropTypes from 'prop-types'
import {useGetCommonsQuery, useGetMeQuery} from "../../store/session-api";
import LoadError from "../load-error";
import ErrorBoundary from "../error-boundary";
import AppHeader from "./app-header";
import AppSidebar from "./app-sidebar";

/**
 * Loads who is logged in and the lists the forms use (species, qualities, ...), both at
 * once, then shows the app. Pages load their own data.
 */
const AppLayout = ({children}) => {
    const me = useGetMeQuery()
    const commons = useGetCommonsQuery()
    const failed = me.isError ? me : commons.isError ? commons : null

    if (failed) {
        return (
            <div className={'max-w-xl mx-auto mt-10'}>
                <LoadError what={'the app'} error={failed.error} retrying={failed.isFetching}
                           onRetry={() => {
                               me.isError && me.refetch()
                               commons.isError && commons.refetch()
                           }}/>
            </div>
        )
    }

    const loading = me.isLoading || commons.isLoading
    return (
        <Spin spinning={loading}>
            <div className={'max-w-screen-2xl mx-auto'}>
                {
                    !loading &&
                    <div>
                        <AppHeader/>
                        <div className={'flex gap-x-2'}>
                            <AppSidebar/>
                            <div className={'mt-1.5 grow'}>
                                {/* A page that fails to draw keeps the header and menu usable. */}
                                <ErrorBoundary>{children}</ErrorBoundary>
                            </div>
                        </div>
                    </div>
                }
            </div>
        </Spin>
    )
}

AppLayout.propTypes = {
    children: PropTypes.any,
}

export default AppLayout
