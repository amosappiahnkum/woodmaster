import {useParams} from "react-router";
import {Spin} from "antd";
import {useGetPalletStatsQuery} from "../../store/pallets-api";
import {fresh} from "../../store/api";
import LoadError from "../../commons/load-error";
import RefreshButton from "../../commons/refresh-button";

// Records per log/sub log. Reloaded each time the tab opens.
export default function PalletStats() {
    const {id} = useParams()
    const {data: palletStats, error, isFetching, refetch} = useGetPalletStatsQuery(id, fresh)

    return (
        <div className={'mb-2 overflow-auto max-h-[400px]'}>
            {error && !isFetching && <LoadError what={'the stats'} error={error} onRetry={refetch}/>}
            <Spin spinning={isFetching}>
                {
                    palletStats &&
                    <>
                        <div className={'!flex !justify-between py-2 border-b font-bold'}>
                            <p>Log/Sub Log</p>
                            <p>Total</p>
                        </div>
                        {
                            !palletStats?.items?.length ? <>No Data</> :
                                palletStats.items.map((item) => (
                                    Object.keys(item).map((itm, index) => (
                                        <div className={'!flex !justify-between py-2 border-b'} key={`${itm}-${index}`}>
                                            <p>{itm}</p>
                                            <p>{item[itm][0]}</p>
                                        </div>
                                    ))
                                ))
                        }
                        <div className={'flex justify-center pt-2'}>
                            <RefreshButton onClick={refetch} loading={isFetching}/>
                        </div>
                    </>
                }
            </Spin>
        </div>
    )
}
