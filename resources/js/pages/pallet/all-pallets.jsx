import {useState} from 'react'
import {Button, Table} from 'antd'
import {useDispatch, useSelector} from 'react-redux'
import {Link, useLocation, useNavigate} from 'react-router-dom'
import {LuPlus} from 'react-icons/lu'
import PageHeader from '../../commons/page-header'
import TlaTableWrapper from '../../commons/table/tla-table-wrapper'
import TlaEdit from '../../commons/tla-edit'
import TlaConfirm from '../../commons/TlaConfirm'
import TlaAddNew from '../../commons/tla-add-new'
import LoadError from '../../commons/load-error'
import FilterPallets from './filter-pallets'
import {TlaError, TlaSuccess} from '../../utils/messages'
import {useCan} from '../../store/session-api'
import {useDeletePalletMutation, useGetPalletsQuery} from '../../store/pallets-api'
import {errorMessage, fresh} from '../../store/api'
import {emptyPalletFilter, setPalletFilter} from '../../store'

const {Column} = Table

// The pallet form wants the latest log number too.
const forEditing = (pallet) => ({...pallet, log: pallet.pallet_logs.at(-1)?.log_number ?? ''})

export default function AllPallets() {
    const dispatch = useDispatch()
    const location = useLocation()
    const navigate = useNavigate()
    const canAdd = useCan('add-pallet')
    const filter = useSelector((state) => state.palletFilter)
    const [page, setPage] = useState(1)
    const {data: pallets, error, isFetching, refetch} = useGetPalletsQuery({...filter, page}, fresh)
    const [deletePallet] = useDeletePalletMutation()
    const filtered = JSON.stringify(filter) !== JSON.stringify(emptyPalletFilter)

    const applyFilter = (values) => {
        setPage(1)
        dispatch(setPalletFilter(values))
    }

    const remove = (id) => deletePallet(id).unwrap()
        .then(() => TlaSuccess('Pallet deleted'))
        .catch((err) => TlaError(errorMessage(err, 'Pallet not deleted')))

    return (
        <>
            <PageHeader title={'Pallets'} description={'Open a pallet to add or print its records.'}
                        actions={canAdd &&
                            <Link to={'/app/pallets/form'} state={{background: location}}>
                                <Button type={'primary'} icon={<LuPlus/>}>New pallet</Button>
                            </Link>}/>
            {error && !isFetching && <LoadError what={'the pallets'} error={error} onRetry={refetch}/>}
            <TlaTableWrapper data={pallets?.data} meta={pallets?.meta} loading={isFetching}
                             onPageChange={setPage} onRefresh={refetch}
                             empty={filtered ? 'No pallet matches the filter' : 'No pallets yet'}
                             filterExtra={<FilterPallets filter={filter} onFilter={applyFilter} loading={isFetching}/>}
                             onRow={({id}) => ({onClick: () => navigate(`/app/pallets/${id}/details`), className: 'row-link'})}>
                <Column title={'Pallet'} dataIndex={'pallet_number'} render={(v) => <span className={'font-medium'}>{v}</span>}/>
                <Column title={'Thickness'} dataIndex={'thickness'}/>
                <Column title={'Quality'} dataIndex={'quality'}/>
                <Column title={'Species'} dataIndex={'species'}/>
                <Column title={'Created'} dataIndex={'custom_created_date'}/>
                <Column title={'Logs'} render={({id, logs_count, pallet_logs}) => (
                    <TlaAddNew link={`/app/pallets/${id}/logs`} data={pallet_logs}>
                        <Button size={'small'} type={'text'} className={'!px-1.5'}>
                            <span className={'tabular'}>{logs_count}</span>
                            <span className={'text-accent'}>View</span>
                        </Button>
                    </TlaAddNew>
                )}/>
                <Column title={'Records'} dataIndex={'wood_count'} align={'right'}/>
                <Column title={'Sheets'} dataIndex={'total_sheets'} align={'right'}/>
                <Column title={'m²'} dataIndex={'square_meter'} align={'right'}/>
                <Column width={76} align={'right'} render={(pallet) => (
                    <div className={'flex justify-end'}>
                        <TlaEdit data={forEditing(pallet)} link={'/app/pallets/form'}/>
                        <TlaConfirm title={`pallet ${pallet.pallet_number}`} callBack={() => remove(pallet.id)}/>
                    </div>
                )}/>
            </TlaTableWrapper>
        </>
    )
}
