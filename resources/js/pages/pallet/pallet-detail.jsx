import {useEffect, useState} from 'react'
import {useOutletContext, useParams} from "react-router";
import {Affix, Button, Card, Col, Row, Spin, Tabs} from "antd";
import WoodTable from "../wood/wood-table";
import WoodForm from "../wood/wood-form";
import FilterWoods, {noWoodFilter} from "../wood/filter-woods";
import PalletInfo from "./pallet-info";
import PalletStats from "./pallet-stats";
import Logs from "./logs";
import LoadError from "../../commons/load-error";
import {loadSubLog, removeSharedSelection, saveSubLog} from "./pallet-selection";
import {useGetPalletLogsQuery, useGetPalletQuery} from "../../store/pallets-api";
import {useGetPalletWoodQuery} from "../../store/wood-api";
import {fresh} from "../../store/api";

function PalletDetail() {
    const {id} = useParams()
    const {setPageInfo} = useOutletContext();

    const pallet = useGetPalletQuery(id, fresh)
    const logs = useGetPalletLogsQuery(id, fresh)
    const palletLogs = logs.data ?? []

    // Which wood is listed: this pallet's own choice, starting unfiltered.
    const [woodFilter, setWoodFilter] = useState(noWoodFilter)
    const [displayAll, setDisplayAll] = useState(false)
    const [page, setPage] = useState(1)
    const wood = useGetPalletWoodQuery({palletId: id, displayAll, page, ...woodFilter}, fresh)

    // Log and sub log that new wood records are saved under.
    const [logId, setLogId] = useState(null)
    const [subLog, setSubLog] = useState(() => loadSubLog(id))
    const [subLogMissing, setSubLogMissing] = useState(false)

    useEffect(() => {
        setPageInfo({title: 'Pallet Detail', buttonText: 'Wood'})
        removeSharedSelection()
    }, [])

    // As before, the pallet opens on its latest log; also when the chosen log is deleted.
    useEffect(() => {
        if (!palletLogs.some((log) => log.id === logId)) {
            setLogId(palletLogs.length ? palletLogs[palletLogs.length - 1].id : null)
        }
    }, [logs.data])

    const changeSubLog = (value) => {
        setSubLog(value)
        saveSubLog(id, value)
        setSubLogMissing(false)
    }

    const refreshAll = () => {
        pallet.refetch()
        logs.refetch()
        wood.refetch()
    }

    if (pallet.isError && !pallet.data) {
        return <LoadError what={'this pallet'} error={pallet.error} onRetry={pallet.refetch} retrying={pallet.isFetching}/>
    }

    return (<div className={'pb-10'}>
        {pallet.isError && !pallet.isFetching &&
            <LoadError what={'this pallet'} error={pallet.error} onRetry={refreshAll} retrying={pallet.isFetching}/>}
        <Spin spinning={pallet.isLoading}>
            {pallet.data &&
                <Row gutter={10}>
                    <Col span={18} xs={24} sm={24} md={18}>
                        <Affix offsetTop={70}>
                            <WoodForm id={id} palletNumber={pallet.data.pallet_number}
                                      totalWoods={Number(pallet.data.wood_count ?? 0)}
                                      logId={logId} subLog={subLog} logsLoading={logs.isLoading}
                                      onSubLogMissing={() => setSubLogMissing(true)}/>
                        </Affix>
                        {logs.isError && !logs.isFetching && !pallet.isError &&
                            <LoadError what={'the logs'} error={logs.error} onRetry={logs.refetch}/>}
                        {wood.isError && !wood.isFetching && !pallet.isError &&
                            <LoadError what={'the wood records'} error={wood.error} onRetry={wood.refetch}/>}
                        <WoodTable
                                wood={wood.data} loading={wood.isFetching}
                                onPageChange={setPage} onRefresh={refreshAll}
                                filter={<>
                                    <FilterWoods value={woodFilter} logs={palletLogs} loading={wood.isFetching}
                                                 onFilter={(values) => {
                                                     setPage(1)
                                                     setWoodFilter(values)
                                                 }}/>
                                    <Button onClick={() => {
                                        setPage(1)
                                        setDisplayAll(!displayAll)
                                    }}>{displayAll ? 'Group' : 'Display All'}</Button>
                                </>}/>
                    </Col>
                    <Col span={6} xs={24} sm={24} md={6}>
                        <Affix offsetTop={70}>
                            <Card>
                                <Tabs destroyOnHidden={true} items={[
                                    {
                                        key: 'detail',
                                        label: 'Pallet Info',
                                        children: <PalletInfo
                                            pallet={pallet.data}
                                            palletLogs={palletLogs}
                                            logsLoading={logs.isLoading}
                                            logId={logId}
                                            onLogChange={setLogId}
                                            subLog={subLog}
                                            subLogMissing={subLogMissing}
                                            onSubLogChange={changeSubLog}/>,
                                        forceRender: true
                                    },
                                    {
                                        key: 'pallet-info',
                                        label: 'Pallet Stats',
                                        children: <PalletStats/>
                                    },
                                    {
                                        key: 'pallet-logs',
                                        label: 'Logs',
                                        children: <Logs palletLogs={palletLogs} loading={logs.isFetching}/>
                                    }
                                ]}/>
                            </Card>
                        </Affix>
                    </Col>
                </Row>}
        </Spin>
    </div>)
}

// A new pallet id starts a new page: its log, sub log and filter never carry over.
export default function PalletDetailPage() {
    const {id} = useParams()
    return <PalletDetail key={id}/>
}
