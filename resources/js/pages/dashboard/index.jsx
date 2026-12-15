import {Button} from 'antd'
import {Link, useLocation} from 'react-router-dom'
import dayjs from 'dayjs'
import {LuPlus} from 'react-icons/lu'
import PageHeader from '../../commons/page-header'
import Figures from '../../commons/figures'
import LoadError from '../../commons/load-error'
import RefreshButton from '../../commons/refresh-button'
import NewestPallets from './newest-pallets'
import {useCan, useGetCommonsQuery} from '../../store/session-api'
import {useGetPalletsQuery} from '../../store/pallets-api'
import {fresh} from '../../store/api'

// Home: the totals and the newest pallets, both reloaded each time the page opens.
export default function Dashboard() {
    const location = useLocation()
    const canAdd = useCan('add-pallet')
    const commons = useGetCommonsQuery(undefined, fresh)
    const newest = useGetPalletsQuery({sort: 'latest'}, fresh)
    const counts = commons.data?.counts ?? {}
    const refreshing = commons.isFetching || newest.isFetching

    return (
        <>
            <PageHeader title={'Overview'} description={dayjs().format('dddd, D MMMM YYYY')}
                        actions={<>
                            <RefreshButton loading={refreshing} onClick={() => {
                                commons.refetch()
                                newest.refetch()
                            }}/>
                            {canAdd &&
                                <Link to={'/app/pallets/form'} state={{background: location}}>
                                    <Button type={'primary'} icon={<LuPlus/>}>New pallet</Button>
                                </Link>}
                        </>}/>

            {commons.isError && !commons.isFetching &&
                <LoadError what={'the totals'} error={commons.error} onRetry={commons.refetch}/>}
            <Figures loading={commons.isFetching && !commons.data} items={[
                {label: 'Pallets', value: counts.pallets},
                {label: 'Logs', value: counts.palletLogs},
                {label: 'Wood records', value: counts.woods},
                {label: 'Species', value: counts.species},
                {label: 'Qualities', value: counts.qualities},
            ]}/>

            <div className={'mt-8'}>
                {newest.isError && !newest.isFetching &&
                    <LoadError what={'the newest pallets'} error={newest.error} onRetry={newest.refetch}/>}
                <NewestPallets pallets={newest.data?.data ?? []} loading={newest.isLoading}/>
            </div>
        </>
    )
}
