import {useEffect, useState} from 'react'
import PropTypes from 'prop-types'
import {connect} from "react-redux";
import {
    handleDeletePallet,
    handleGetPalletLogs,
    handleGetPalletWood,
    handleGetSinglePallet
} from "../../actions/pallet/Action";
import {useOutletContext, useParams} from "react-router";
import {Affix, Button, Card, Col, Row, Spin, Tabs} from "antd";
import WoodTable from "../wood/wood-table";
import WoodForm from "../wood/wood-form";
import PalletInfo from "./pallet-info";
import PalletStats from "./pallet-stats";
import Logs from "./logs";
import {loadSubLog, removeSharedSelection, saveSubLog} from "./pallet-selection";

function PalletDetail(props) {
    const {getPallet, getPalletWood, getPalletLogs, palletWood, pallet, palletLogs, filter} = props
    const [loading, setLoading] = useState(true)
    const [displayAll, setDisplayAll] = useState(false)
    const [loadingWood, setLoadingWood] = useState(true)
    const [loadingLogs, setLoadingLogs] = useState(true)
    const {setPageInfo} = useOutletContext();
    const {id} = useParams()

    // Log and sub log that new wood records are saved under. Kept here, per pallet,
    // instead of in browser storage shared by every pallet and tab.
    const [logId, setLogId] = useState(null)
    const [subLog, setSubLog] = useState(() => loadSubLog(id))
    const [subLogMissing, setSubLogMissing] = useState(false)

    // Only this pallet's logs: the store can still hold the previous pallet's list.
    const logs = palletLogs.filter((log) => String(log.pallet_id) === String(id))

    const changeSubLog = (value) => {
        setSubLog(value)
        saveSubLog(id, value)
        setSubLogMissing(false)
    }

    const loadLogs = () => {
        setLoadingLogs(true)
        return getPalletLogs(id).then((res) => {
            // As before: the pallet opens on its latest log.
            setLogId(res.data.length ? res.data[res.data.length - 1].id : null)
            setLoadingLogs(false)
        })
    }

    const loadWood = () => {
        filter['displayAll'] = displayAll
        return getPalletWood(new URLSearchParams(filter))
    }

    // After deleting a log: refresh what changed instead of reloading the page.
    const refresh = () => Promise.all([getPallet(id), loadLogs(), loadWood()])

    let pageData = {
        title: 'Pallet Detail', buttonText: 'Wood'
    }

    filter['palletId'] = id

    useEffect(() => {
        setPageInfo(pageData)
        removeSharedSelection()

        getPallet(id).then(() => setLoading(false))
        loadLogs()
        filter['displayAll'] = false
        getPalletWood(new URLSearchParams(filter)).then(() => setLoadingWood(false))
    }, [])

    return (<div className={'pb-10'}>
        <Spin spinning={loadingWood || loading}>
            {/*<FilterPallets/>*/}
            {(!loading && !loadingWood) &&
                <Row gutter={10}>
                    <Col span={18} xs={24} sm={24} md={18}>
                        <Affix offsetTop={70}>
                            <WoodForm id={id} palletNumber={pallet?.pallet_number}
                                      logId={logId} subLog={subLog} logsLoading={loadingLogs}
                                      onSubLogMissing={() => setSubLogMissing(true)}/>
                        </Affix>
                        <WoodTable displayAllNode={
                            <Button onClick={() => {
                                setDisplayAll(!displayAll)
                                setLoadingWood(true);
                                filter['displayAll'] = !displayAll;
                                getPalletWood(new URLSearchParams(filter)).then(() => setLoadingWood(false))
                            }}>{displayAll ? 'Group' : 'Display All'}</Button>
                        } wood={palletWood}/>
                    </Col>
                    <Col span={6} xs={24} sm={24} md={6}>
                        <Affix offsetTop={70}>
                            <Card>
                                <Tabs destroyOnHidden={true} items={[
                                    {
                                        key: 'detail',
                                        label: 'Pallet Info',
                                        children: <PalletInfo
                                            pallet={pallet}
                                            palletLogs={logs}
                                            logsLoading={loadingLogs}
                                            logId={logId}
                                            onLogChange={setLogId}
                                            subLog={subLog}
                                            subLogMissing={subLogMissing}
                                            onSubLogChange={changeSubLog}
                                            loading={loading}/>,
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
                                        children: <Logs palletLogs={logs} loading={loadingLogs}
                                                        onDeleted={refresh}/>
                                    }
                                ]}/>
                            </Card>
                        </Affix>
                    </Col>
                </Row>}
        </Spin>
    </div>)
}

PalletDetail.propTypes = {
    pageInfo: PropTypes.object,
    palletWood: PropTypes.object,
    getPallet: PropTypes.func,
    getPalletWood: PropTypes.func,
    getPalletLogs: PropTypes.func,
    deletePallet: PropTypes.func,
    pallet: PropTypes.object,
    filter: PropTypes.object,
    palletLogs: PropTypes.array
}

const mapStateToProps = (state) => ({
    pallet: state.palletReducer.pallet,
    palletWood: state.woodReducer.woods,
    palletLogs: state.palletReducer.palletLogs,
    filter: state.woodReducer.filter
})

const mapDispatchToProps = (dispatch) => ({
    getPallet: (id) => dispatch(handleGetSinglePallet(id)),
    getPalletWood: (id) => dispatch(handleGetPalletWood(id)),
    getPalletLogs: (id) => dispatch(handleGetPalletLogs(id)),
    deletePallet: (id) => dispatch(handleDeletePallet(id)),
})

export default connect(mapStateToProps, mapDispatchToProps)(PalletDetail)
