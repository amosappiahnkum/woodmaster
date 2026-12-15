import {useEffect, useState} from 'react'
import {useOutletContext} from 'react-router'
import WoodTable from "./wood-table";
import LoadError from "../../commons/load-error";
import {useGetAllWoodQuery} from "../../store/wood-api";
import {fresh} from "../../store/api";

export default function AllWood() {
    const [page, setPage] = useState(1)
    const {data, error, isFetching, refetch} = useGetAllWoodQuery(page, fresh)
    const {setPageInfo} = useOutletContext();

    useEffect(() => {
        setPageInfo({title: 'Wood', addLink: '/app/wood/form', buttonText: 'Wood'})
    }, [])

    return (
        <div className={'pb-10'}>
            {error && !isFetching && <LoadError what={'the wood records'} error={error} onRetry={refetch}/>}
            <WoodTable wood={data} loading={isFetching} onPageChange={setPage} onRefresh={refetch}/>
        </div>
    )
}
