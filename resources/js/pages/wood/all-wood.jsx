import {useState} from 'react'
import PageHeader from '../../commons/page-header'
import LoadError from '../../commons/load-error'
import WoodTable from './wood-table'
import {useGetAllWoodQuery} from '../../store/wood-api'
import {fresh} from '../../store/api'

export default function AllWood() {
    const [page, setPage] = useState(1)
    const {data, error, isFetching, refetch} = useGetAllWoodQuery(page, fresh)

    return (
        <>
            <PageHeader title={'Wood records'} description={'Every record, on all pallets.'}/>
            {error && !isFetching && <LoadError what={'the wood records'} error={error} onRetry={refetch}/>}
            <WoodTable wood={data} loading={isFetching} onPageChange={setPage} onRefresh={refetch}/>
        </>
    )
}
