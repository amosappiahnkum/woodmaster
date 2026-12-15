import PropTypes from 'prop-types'
import {Card, Descriptions, Divider, Input} from "antd";
import TlaEdit from "../../commons/tla-edit";
import PalletLogs from "./pallet-logs";

export default function PalletInfo(props) {
    const {pallet, palletLogs, logsLoading, logId, onLogChange, subLog, subLogMissing, onSubLogChange} = props

    return (
        <Card>
            <div className={'mb-2 flex gap-2'}>
                <div className={'w-1/2'}>
                    <PalletLogs palletLogs={palletLogs} loading={logsLoading}
                                logId={logId} onLogChange={onLogChange}/>
                </div>
                <div className={'w-1/2'}>
                    <p className={'uppercase'}>Sub&nbsp;Log</p>
                    <Input value={subLog}
                           status={subLogMissing ? 'error' : undefined}
                           onChange={(e) => onSubLogChange(e.target.value)}/>
                    {subLogMissing && <p className={'text-red-600 text-xs mt-1'}>Enter a sub log</p>}
                </div>
            </div>
            <Divider className={'!m-1'}/>
            <Descriptions layout='vertical' size={'small'} column={1}>
                <Descriptions.Item label="PALLET #">{pallet?.pallet_number}</Descriptions.Item>
                <Descriptions.Item label="THICKNESS">{pallet?.thickness}</Descriptions.Item>
                <Descriptions.Item label="QUALITY">{pallet?.quality}</Descriptions.Item>
                <Descriptions.Item label="SPECIES">{pallet?.species}</Descriptions.Item>
                <Descriptions.Item label="DATE">{pallet?.custom_created_date}</Descriptions.Item>
            </Descriptions>
            <Divider className={'!m-1'}/>
            <div className={'flex justify-center'}>
                <TlaEdit icon text={"Edit Pallet"}
                         data={{...pallet, log: palletLogs[palletLogs?.length - 1]?.log_number}}
                         link={'/app/pallets/form'} type={'text'}/>
            </div>
        </Card>
    )
}

PalletInfo.propTypes = {
    pallet: PropTypes.object,
    palletLogs: PropTypes.array,
    logsLoading: PropTypes.bool,
    logId: PropTypes.number,
    onLogChange: PropTypes.func.isRequired,
    subLog: PropTypes.string.isRequired,
    subLogMissing: PropTypes.bool,
    onSubLogChange: PropTypes.func.isRequired,
}

