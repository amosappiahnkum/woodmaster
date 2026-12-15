import {lazy} from 'react'
import {Route, Routes} from 'react-router-dom'

const PalletForm = lazy(() => import('../../pages/pallet/pallet-form'))
const SpeciesForm = lazy(() => import('../../pages/species/species-form'))
const ShowPalletLogs = lazy(() => import('../../pages/pallet/show-pallet-logs'))
const WoodEditForm = lazy(() => import('../../pages/wood/wood-edit-form'))
const EditWoodLogForm = lazy(() => import('../../pages/wood/edit-wood-log-form'))
const MoveWoodForm = lazy(() => import('../../pages/wood/move-wood-form'))

// Dialogs, drawn over the page they were opened from.
export const ModalRoutes = () => (
    <Routes>
        <Route path='app'>
            <Route path='pallets/form' element={<PalletForm/>}/>
            <Route path='species/form' element={<SpeciesForm/>}/>
            <Route path='pallets/:id/logs' element={<ShowPalletLogs/>}/>
            <Route path='wood/form' element={<WoodEditForm/>}/>
            <Route path='pallet/:id/woods/edit-log' element={<EditWoodLogForm/>}/>
            <Route path='pallet/:id/woods/move' element={<MoveWoodForm/>}/>
        </Route>
    </Routes>
)
