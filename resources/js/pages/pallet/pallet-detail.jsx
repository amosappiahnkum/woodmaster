import {useEffect, useState} from 'react'
import {useParams} from 'react-router'
import {Checkbox, Spin, Tabs} from 'antd'
import PageHeader from '../../commons/page-header'
import Figures from '../../commons/figures'
import LoadError from '../../commons/load-error'
import TlaEdit from '../../commons/tla-edit'
import WoodTable from '../wood/wood-table'
import WoodForm from '../wood/wood-form'
import FilterWoods, {noWoodFilter} from '../wood/filter-woods'
import CalibratePrinterButton from '../wood/calibrate-printer-button'
import ReportButtons from './report-buttons'
import PalletStats from './pallet-stats'
import Logs from './logs'
import {loadSubLog, removeSharedSelection, saveSubLog} from './pallet-selection'
import {useGetPalletLogsQuery, useGetPalletQuery} from '../../store/pallets-api'
import {useGetPalletWoodQuery} from '../../store/wood-api'
import {fresh} from '../../store/api'

function PalletDetail() {
    const {id} = useParams()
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

    useEffect(() => removeSharedSelection(), [])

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
    if (!pallet.data) {
        return <div className={'flex justify-center py-24'}><Spin/></div>
    }

    const p = pallet.data

    return (
        <>
            {pallet.isError && !pallet.isFetching &&
                <LoadError what={'this pallet'} error={pallet.error} onRetry={refreshAll} retrying={pallet.isFetching}/>}

            <PageHeader back={{link: '/app/pallets', title: 'Pallets'}} title={`Pallet ${p.pallet_number}`}
                        description={[p.thickness, p.quality, p.species, p.custom_created_date].filter(Boolean).join('  ·  ')}
                        actions={<>
                            <TlaEdit text={'Edit pallet'} link={'/app/pallets/form'}
                                     data={{...p, log: palletLogs.at(-1)?.log_number}}/>
                            <CalibratePrinterButton/>
                            <ReportButtons id={id} palletNumber={p.pallet_number} empty={Number(p.wood_count) === 0}/>
                        </>}/>

            <Figures items={[
                {label: 'Records', value: Number(p.wood_count ?? 0)},
                {label: 'Sheets', value: Number(p.total_sheets ?? 0)},
                {label: 'Square metres', value: Number(p.square_meter ?? 0), unit: 'm²'},
                {label: 'Logs', value: palletLogs.length},
            ]}/>

            <div className={'mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_280px]'}>
                <div className={'min-w-0 space-y-4'}>
                    {/* Stays in view while scrolling the records. */}
                    <div className={'z-10 -mx-1 bg-canvas px-1 pt-1 md:sticky md:top-0'}>
                        <WoodForm id={id} logs={palletLogs} logsLoading={logs.isLoading}
                                  logId={logId} onLogChange={setLogId}
                                  subLog={subLog} subLogMissing={subLogMissing} onSubLogChange={changeSubLog}
                                  onSubLogMissing={() => setSubLogMissing(true)}/>
                    </div>
                    {logs.isError && !logs.isFetching && !pallet.isError &&
                        <LoadError what={'the logs'} error={logs.error} onRetry={logs.refetch}/>}
                    {wood.isError && !wood.isFetching && !pallet.isError &&
                        <LoadError what={'the wood records'} error={wood.error} onRetry={wood.refetch}/>}
                    <WoodTable
                        wood={wood.data} loading={wood.isFetching} onPageChange={setPage} onRefresh={refreshAll}
                        filter={
                            <div className={'flex flex-wrap items-center justify-between gap-2'}>
                                <FilterWoods value={woodFilter} logs={palletLogs} loading={wood.isFetching}
                                             onFilter={(values) => {
                                                 setPage(1)
                                                 setWoodFilter(values)
                                             }}/>
                                <Checkbox checked={displayAll} onChange={(e) => {
                                    setPage(1)
                                    setDisplayAll(e.target.checked)
                                }}>Show all on one page</Checkbox>
                            </div>}/>
                </div>

                <aside className={'min-w-0'}>
                    <div className={'rounded-lg border xl:sticky xl:top-1 border-line bg-white px-4 pt-1 pb-4'}>
                        <Tabs destroyOnHidden items={[
                            {key: 'logs', label: 'Logs', children: <Logs palletLogs={palletLogs} loading={logs.isFetching}/>},
                            // Loaded when opened.
                            {key: 'stats', label: 'Records per sub log', children: <PalletStats/>},
                        ]}/>
                    </div>
                </aside>
            </div>
        </>
    )
}

// A new pallet id starts a new page: its log, sub log and filter never carry over.
export default function PalletDetailPage() {
    const {id} = useParams()
    return <PalletDetail key={id}/>
}
