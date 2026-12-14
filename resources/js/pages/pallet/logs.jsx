import PropTypes from 'prop-types'
import {connect} from "react-redux";
import {handleDeletePalletLog} from "../../actions/pallet/Action";
import {Spin} from "antd";
import {TlaError, TlaSuccess} from "../../utils/messages";
import TlaConfirm from "../../commons/TlaConfirm";

/**
 * The pallet's logs, with delete. The pallet page loads the list and refreshes
 * itself after a delete (see pallet-detail.jsx).
 */
function Logs(props) {
    const {palletLogs, loading, deletePalletLog, onDeleted} = props

    return (
        <div className={'mb-2 overflow-auto max-h-[400px]'}>
            <Spin spinning={loading}>
                {
                    (!loading && palletLogs.length > 0) &&
                    <div>
                        {
                            palletLogs.map(({id, pallet_id, log_number}) => (
                                <div key={id} className={'flex justify-between items-center border-b pb-2'}>
                                    {log_number}
                                    <TlaConfirm title={`log ${log_number} and all its wood records`}
                                                callBack={() => deletePalletLog({
                                                    palletId: pallet_id,
                                                    logNumber: log_number
                                                }).then(() => {
                                                    TlaSuccess("Log Deleted")
                                                    return onDeleted()
                                                }).catch((error) => {
                                                    TlaError(error.response?.data?.message ?? 'Log not deleted')
                                                })}/>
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
    deletePalletLog: PropTypes.func,
    onDeleted: PropTypes.func.isRequired,
}

const mapDispatchToProps = (dispatch) => ({
    deletePalletLog: (data) => dispatch(handleDeletePalletLog(data)),
})

export default connect(null, mapDispatchToProps)(Logs)
