import PropTypes from 'prop-types'
import {Spin} from 'antd'
import {TlaError, TlaSuccess} from '../../utils/messages'
import TlaConfirm from '../../commons/TlaConfirm'
import {useDeletePalletLogMutation} from '../../store/pallets-api'
import {errorMessage} from '../../store/api'

/**
 * The pallet's logs, with delete. The pallet page loads the list; after a delete the
 * pallet, its logs, stats and wood reload by themselves.
 */
export default function Logs({palletLogs, loading}) {
    const [deletePalletLog] = useDeletePalletLogMutation()

    return (
        <Spin spinning={loading}>
            <div className={'max-h-[400px] overflow-auto'}>
                {palletLogs.length === 0 && <p className={'py-6 text-center text-muted'}>No logs</p>}
                {palletLogs.map(({id, pallet_id, log_number}) => (
                    <div key={id} className={'flex items-center justify-between border-b border-line/70 py-1'}>
                        <span className={'tabular text-[13.5px]'}>{log_number}</span>
                        <TlaConfirm title={`log ${log_number} and all its wood records`}
                                    callBack={() => deletePalletLog({palletId: pallet_id, logNumber: log_number}).unwrap()
                                        .then(() => TlaSuccess('Log deleted'))
                                        .catch((error) => TlaError(errorMessage(error, 'Log not deleted')))}/>
                    </div>
                ))}
            </div>
        </Spin>
    )
}

Logs.propTypes = {
    palletLogs: PropTypes.array.isRequired,
    loading: PropTypes.bool,
}
