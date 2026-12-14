import React, {useState} from 'react'
import {Button, Space, Table} from 'antd'
import PropTypes from 'prop-types'
import {connect} from "react-redux";
import TlaTableWrapper from "../../commons/table/tla-table-wrapper";
import {handleDeleteWood, handlePrintBarcode} from "../../actions/wood/Action";
import TlaEdit from "../../commons/tla-edit";
import {FiPrinter} from "react-icons/fi";
import {handleGetPalletWood} from "../../actions/pallet/Action";
import {useParams} from "react-router";
import TlaConfirm from "../../commons/TlaConfirm";
import {TlaError, TlaSuccess} from "../../utils/messages";
import TlaAddNew from "../../commons/tla-add-new";
import TotalSquareMeter from "../pallet/total-square-meter";
import FilterWoods from "./filter-woods";

const {Column} = Table

function WoodTable(props) {
    const {wood, getWood, loadWood, deleteWood, filter, printBarCode, displayAllNode} = props
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const {id} = useParams()
    // The all-wood page has no pallet: hide what works on one pallet (its logs,
    // moving, its totals).
    const onPallet = Boolean(id)
    return (
        <div className={'pb-10'}>
            <TlaTableWrapper
                filterExtra={onPallet ?
                    <>
                        <FilterWoods/>
                        {displayAllNode}
                    </> : undefined
                }
                hasSelection
                filterObj={id ? {...filter, palletId: id} : {}}
                callbackFunction={loadWood ?? getWood}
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
                                        callBack={() => {
                                            deleteWood(selectedRowKeys)
                                                .then(() => {
                                                    window.location.reload()
                                                    TlaSuccess('Wood Deleted')
                                                })
                                        }}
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
                {/*<Column title="parcel" dataIndex={'parcel'}/>*/}
                <Column title="Action" render={(value) => (
                    <Space>
                        <TlaEdit icon data={value} link={'/app/wood/form'} type={'text'}/>
                        <TlaConfirm title={'Wood'} callBack={() => {
                            deleteWood(value.id).then(() => TlaSuccess('Wood Deleted'))
                        }}/>
                        <Button onClick={() => {
                            printBarCode(value.id)
                                .then(() => TlaSuccess('Label sent to the printer'))
                                .catch((error) => TlaError(error.response?.data?.message ?? 'Label not printed'))
                        }} title={'Print Barcode'} icon={<FiPrinter/>}/>
                    </Space>
                )}/>
            </TlaTableWrapper>
        </div>
    )
}

WoodTable.propTypes = {
    deleteWood: PropTypes.func,
    wood: PropTypes.object,
    filter: PropTypes.object,
    getWood: PropTypes.func,
    // Loads a page of wood when the table is not on a pallet (the all-wood page).
    loadWood: PropTypes.func,
    displayAllNode: PropTypes.any,
    printBarCode: PropTypes.func
}

const mapStateToProps = (state) => ({
    filter: state.woodReducer.filter
})

const mapDispatchToProps = (dispatch) => ({
    deleteWood: (id) => dispatch(handleDeleteWood(id)),
    printBarCode: (id) => dispatch(handlePrintBarcode(id)),
    getWood: (id) => dispatch(handleGetPalletWood(id))
})

export default connect(mapStateToProps, mapDispatchToProps)(WoodTable)
