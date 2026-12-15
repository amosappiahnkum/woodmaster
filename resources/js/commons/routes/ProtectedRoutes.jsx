import {lazy, Suspense} from 'react'
import {useLocation} from 'react-router'
import {Route, Routes} from 'react-router-dom'
import {Spin} from 'antd'
import {ModalRoutes} from './ModalRoutes'

// Each screen is loaded the first time it is opened.
const Dashboard = lazy(() => import('../../pages/dashboard'))
const AllPallets = lazy(() => import('../../pages/pallet/all-pallets'))
const PalletDetail = lazy(() => import('../../pages/pallet/pallet-detail'))
const AllWood = lazy(() => import('../../pages/wood/all-wood'))
const AllSpecies = lazy(() => import('../../pages/species/all-species'))
const NotFound = lazy(() => import('../../pages/common/not-found'))

export const Loading = () => <div className={'flex justify-center py-24'}><Spin/></div>

export default function ProtectedRoutes() {
    const location = useLocation()
    // A dialog link keeps the page it was opened from underneath (state.background).
    const background = location.state?.background

    return (
        <Suspense fallback={<Loading/>}>
            {background && <ModalRoutes/>}
            <Routes location={background || location}>
                <Route path='/' element={<Dashboard/>}/>
                <Route path='home' element={<Dashboard/>}/>
                <Route path='app'>
                    <Route path='pallets' element={<AllPallets/>}/>
                    <Route path='pallets/:id/details' element={<PalletDetail/>}/>
                    <Route path='wood' element={<AllWood/>}/>
                    <Route path='species' element={<AllSpecies/>}/>
                </Route>
                <Route path='*' element={<NotFound/>}/>
            </Routes>
        </Suspense>
    )
}
