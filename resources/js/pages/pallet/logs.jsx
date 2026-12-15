import PropTypes from 'prop-types'
import {Spin} from "antd";
import {TlaError, TlaSuccess} from "../../utils/messages";
import TlaConfirm from "../../commons/TlaConfirm";
import {useDeletePalletLogMutation} from "../../store/pallets-api";
import {errorMessage} from "../../store/api";

/**
 * The pallet's logs, with delete. The pallet page loads the list; after a delete the
 * pallet, its logs, stats and wood reload by themselves.
 */
export default function Logs({palletLogs, loading}) {
    const [deletePalletLog] = useDeletePalletLogMutation()

    return (
        <div className={'mb-2 overflow-auto max-h-[400px]'}>
            <Spin spinning={loading}>
                {
                    palletLogs.length > 0 &&
                    <div>
                        {
                            palletLogs.map(({id, pallet_id, log_number}) => (
                                <div key={id} className={'flex justify-between items-center border-b pb-2'}>
                                    {log_number}
                                    <TlaConfirm title={`log ${log_number} and all its wood records`}
                                                callBack={() => deletePalletLog({palletId: pallet_id, logNumber: log_number})
                                                    .unwrap()
                                                    .then(() => TlaSuccess("Log Deleted"))
                                                    .catch((error) => TlaError(errorMessage(error, 'Log not deleted')))}/>
                                </div>
                            ))
                        }
                    </div>
                }
            </Spin>
        </div>
    )
}

Logs.propTypes = {
    palletLogs: PropTypes.array.isRequired,
    loading: PropTypes.bool,
}
