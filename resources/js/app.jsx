import './bootstrap'
import {createRoot} from 'react-dom/client'
import {Provider} from 'react-redux'
import {BrowserRouter} from 'react-router-dom'
import {ConfigProvider} from 'antd'
import {store} from './store'
import {theme} from './theme'
import AppLayout from './commons/app-layout'
import ProtectedRoutes from './commons/routes/ProtectedRoutes'
import ErrorBoundary from './commons/error-boundary'

// Notifications and confirm dialogs are opened outside the page tree: give them the theme too.
ConfigProvider.config({holderRender: (children) => <ConfigProvider theme={theme}>{children}</ConfigProvider>})

const element = document.getElementById('root')
if (element) {
    createRoot(element).render(
        <ErrorBoundary>
            <ConfigProvider theme={theme}>
                <Provider store={store}>
                    <BrowserRouter>
                        <AppLayout>
                            <ProtectedRoutes/>
                        </AppLayout>
                    </BrowserRouter>
                </Provider>
            </ConfigProvider>
        </ErrorBoundary>
    )
}
