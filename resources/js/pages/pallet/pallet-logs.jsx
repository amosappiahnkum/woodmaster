import PropTypes from 'prop-types'
import {Select, Spin} from "antd";

/**
 * The log new wood records are saved under. The pallet page owns the choice and
 * the list (see pallet-detail.jsx).
 */
export default function PalletLogs(props) {
    const {palletLogs, loading, logId, onLogChange} = props

    return (
        <div className={'mb-2'}>
            <p className={'uppercase'}>Log</p>
            <Spin spinning={loading}>
                {
                    (!loading && palletLogs.length > 0) &&
                    <Select onChange={onLogChange} className={'w-full'} value={logId}>
                        {
                            palletLogs.map(({id, log_number}) => (
                                <Select.Option key={id} value={id}>{log_number}</Select.Option>
                            ))
                        }
                    </Select>
                }
            </Spin>
        </div>
    )
}

PalletLogs.propTypes = {
    palletLogs: PropTypes.array.isRequired,
    loading: PropTypes.bool,
    logId: PropTypes.number,
    onLogChange: PropTypes.func.isRequired,
}
