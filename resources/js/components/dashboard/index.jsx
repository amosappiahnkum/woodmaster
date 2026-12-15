import Widget from "./widget";
import {useGetCommonsQuery} from "../../store/session-api";
import {fresh} from "../../store/api";
import RefreshButton from "../../commons/refresh-button";
import LoadError from "../../commons/load-error";

// Counts on the home page: reloaded each time the page opens.
export default function Dashboard() {
    const {data, error, isFetching, refetch} = useGetCommonsQuery(undefined, fresh)
    const counts = data?.counts ?? {}

    return (
        <div className={'mt-1.5'}>
            {error && !isFetching && <LoadError what={'the counts'} error={error} onRetry={refetch}/>}
            <div className={'flex-wrap flex gap-2'}>
                <Widget title={'Total Pallets'} value={counts.pallets}/>
                <Widget title={'Total Species'} value={counts.species}/>
                <Widget title={'Total Qualities'} value={counts.qualities}/>
                <Widget title={'Total Logs'} value={counts.palletLogs}/>
                <Widget title={'Total Woods'} value={counts.woods}/>
            </div>
            <div className={'mt-2'}>
                <RefreshButton onClick={refetch} loading={isFetching}/>
            </div>
        </div>
    )
}
