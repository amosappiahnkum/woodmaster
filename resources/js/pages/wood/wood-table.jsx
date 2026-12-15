import {useState} from 'react'
import {Button, Space, Table} from 'antd'
import PropTypes from 'prop-types'
import {useParams} from "react-router";
import {FiPrinter} from "react-icons/fi";
import TlaTableWrapper from "../../commons/table/tla-table-wrapper";
import TlaEdit from "../../commons/tla-edit";
import TlaConfirm from "../../commons/TlaConfirm";
import TlaAddNew from "../../commons/tla-add-new";
import TotalSquareMeter from "../pallet/total-square-meter";
import {TlaError, TlaSuccess} from "../../utils/messages";
import {useDeleteWoodMutation, usePrintLabelMutation} from "../../store/wood-api";
import {errorMessage} from "../../store/api";

const {Column} = Table

/**
 * Wood records, on a pallet's page or the all-wood page. The page loads them and
 * passes `loading`, onPageChange and onRefresh.
 */
export default function WoodTable({wood, loading, onPageChange, onRefresh, filter}) {
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const [deleteWood] = useDeleteWoodMutation()
    const [printLabel] = usePrintLabelMutation()
    const {id} = useParams()
    // The all-wood page has no pallet: hide what works on one pallet (its logs,
    // moving, its totals).
    const onPallet = Boolean(id)

    const remove = (ids, done) => deleteWood(ids).unwrap()
        .then(() => {
            TlaSuccess('Wood Deleted')
            done?.()
        })
        .catch((err) => TlaError(errorMessage(err, 'Wood not deleted')))

    return (
        <div className={'pb-10'}>
            <TlaTableWrapper
                filterExtra={onPallet ? filter : undefined}
                hasSelection
                loading={loading}
                onPageChange={onPageChange}
                onRefresh={onRefresh}
                data={wood?.data}
                meta={wood?.meta}
                setSelectedRows={setSelectedRowKeys}
                rowSelectionActions={
                    selectedRowKeys.length > 0 ?
                        <Space>
                            {onPallet && <>
                                <TlaAddNew data={{sub_logs: selectedRowKeys, pallet_id: id}}
                                           link={`/app/pallet/${id}/woods/edit-log`}>
                                    <Button>Edit Log N<u>o</u></Button>
                                </TlaAddNew>
                                <TlaAddNew data={{sub_logs: selectedRowKeys}} link={`/app/pallet/${id}/woods/move`}>
                                    <Button>Move</Button>
                                </TlaAddNew>
                            </>}
                            <TlaConfirm title={'Wood(s)'} btnText={'Delete'}
                                        callBack={() => remove(selectedRowKeys.join(','), () => setSelectedRowKeys([]))}
                                        showIcon={false}/>
                        </Space> : <></>
                }
                extra={onPallet &&
                    <Space>
                        <TotalSquareMeter/>
                        <TlaAddNew data={{sub_logs: []}} link={`/app/pallet/${id}/woods/move`}>
                            <Button>Move</Button>
                        </TlaAddNew>
                    </Space>
                }>
                <Column hidden title="id" dataIndex={'id'}/>
                <Column title="number" dataIndex={'number'}/>
                <Column title="log" dataIndex={'log'}/>
                <Column title="sub log" dataIndex={'sub_log'}/>
                <Column title="length" dataIndex={'length'}/>
                <Column title="width" dataIndex={'width'}/>
                <Column title="sheets" dataIndex={'sheets'}/>
                <Column title="square meter" dataIndex={'square_meter'}/>
                <Column title="Action" render={(value) => (
                    <Space>
                        <TlaEdit icon data={value} link={'/app/wood/form'} type={'text'}/>
                        <TlaConfirm title={'Wood'} callBack={() => remove(value.id)}/>
                        <Button onClick={() => {
                            printLabel(value.id).unwrap()
                                .then(() => TlaSuccess('Label sent to the printer'))
                                .catch((err) => TlaError(errorMessage(err, 'Label not printed')))
                        }} title={'Print Barcode'} icon={<FiPrinter/>}/>
                    </Space>
                )}/>
            </TlaTableWrapper>
        </div>
    )
}

WoodTable.propTypes = {
    wood: PropTypes.object,
    loading: PropTypes.bool,
    onPageChange: PropTypes.func.isRequired,
    onRefresh: PropTypes.func,
    filter: PropTypes.node,
}
