import {Spin} from 'antd'
import {useParams} from 'react-router'
import {useGetPalletStatsQuery} from '../../store/pallets-api'
import {fresh} from '../../store/api'
import LoadError from '../../commons/load-error'
import RefreshButton from '../../commons/refresh-button'

// Records per log / sub log. Reloaded each time the tab opens.
export default function PalletStats() {
    const {id} = useParams()
    const {data, error, isFetching, refetch} = useGetPalletStatsQuery(id, fresh)
    // {items: [{"L1/A": [3]}, ...]} -> [["L1/A", 3], ...]
    const rows = (data?.items ?? []).flatMap((item) => Object.entries(item).map(([name, [total]]) => [name, total]))

    return (
        <div>
            {error && !isFetching && <LoadError what={'the stats'} error={error} onRetry={refetch}/>}
            <Spin spinning={isFetching}>
                <div className={'flex justify-between border-b border-line pb-2 text-[12.5px] text-muted'}>
                    <span>Log / sub log</span><span>Records</span>
                </div>
                <div className={'max-h-[360px] overflow-auto'}>
                    {data && rows.length === 0 && <p className={'py-6 text-center text-muted'}>No records yet</p>}
                    {rows.map(([name, total]) => (
                        <div key={name} className={'tabular flex justify-between border-b border-line/70 py-2 text-[13.5px]'}>
                            <span>{name}</span><span className={'font-medium'}>{total}</span>
                        </div>
                    ))}
                </div>
            </Spin>
            <div className={'mt-3'}><RefreshButton onClick={refetch} loading={isFetching}/></div>
        </div>
    )
}
