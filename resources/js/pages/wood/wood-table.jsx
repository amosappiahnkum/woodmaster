import {useState} from 'react'
import PropTypes from 'prop-types'
import {Button, Table, Tooltip} from 'antd'
import {useParams} from 'react-router'
import {LuArrowRightLeft, LuPrinter, LuTag} from 'react-icons/lu'
import TlaTableWrapper from '../../commons/table/tla-table-wrapper'
import TlaEdit from '../../commons/tla-edit'
import TlaConfirm from '../../commons/TlaConfirm'
import TlaAddNew from '../../commons/tla-add-new'
import {TlaError, TlaSuccess} from '../../utils/messages'
import {useDeleteWoodMutation, usePrintLabelMutation} from '../../store/wood-api'
import {errorMessage} from '../../store/api'

const {Column} = Table

/**
 * Wood records, on a pallet's page or the all-wood page. The page loads them and
 * passes `loading`, onPageChange and onRefresh.
 */
export default function WoodTable({wood, loading, onPageChange, onRefresh, filter, extra}) {
    const [selected, setSelected] = useState([])
    const [deleteWood] = useDeleteWoodMutation()
    const [printLabel] = usePrintLabelMutation()
    const {id} = useParams()
    // The all-wood page has no pallet: hide what works on one pallet (its logs, moving).
    const onPallet = Boolean(id)

    const remove = (ids, done) => deleteWood(ids).unwrap()
        .then(() => {
            TlaSuccess('Deleted')
            done?.()
        })
        .catch((err) => TlaError(errorMessage(err, 'Not deleted')))

    const print = (woodId) => printLabel(woodId).unwrap()
        .then(() => TlaSuccess('Label sent to the printer'))
        .catch((err) => TlaError(errorMessage(err, 'Label not printed')))

    const count = selected.length
    const selectionActions = count > 0 &&
        <div className={'flex items-center gap-2 border-l border-line pl-3'}>
            <span className={'text-[13px] font-medium'}>{count} selected</span>
            {onPallet && <>
                <TlaAddNew data={{sub_logs: selected, pallet_id: id}} link={`/app/pallet/${id}/woods/edit-log`}>
                    <Button size={'small'} icon={<LuTag/>}>Change log</Button>
                </TlaAddNew>
                <TlaAddNew data={{sub_logs: selected}} link={`/app/pallet/${id}/woods/move`}>
                    <Button size={'small'} icon={<LuArrowRightLeft/>}>Move</Button>
                </TlaAddNew>
            </>}
            <TlaConfirm title={`${count} record${count > 1 ? 's' : ''}`} btnText={'Delete'} showIcon={false}
                        callBack={() => remove(selected.join(','), () => setSelected([]))}/>
        </div>

    return (
        <TlaTableWrapper hasSelection loading={loading} onPageChange={onPageChange} onRefresh={onRefresh}
                         data={wood?.data} meta={wood?.meta} setSelectedRows={setSelected}
                         rowSelectionActions={selectionActions} empty={'No records yet'}
                         filterExtra={onPallet ? filter : undefined}
                         extra={<>
                             {extra}
                             {onPallet && count === 0 &&
                                 <TlaAddNew data={{sub_logs: []}} link={`/app/pallet/${id}/woods/move`}>
                                     <Button icon={<LuArrowRightLeft/>}>Move a log</Button>
                                 </TlaAddNew>}
                         </>}>
            <Column title={'No.'} dataIndex={'number'}/>
            <Column title={'Log'} dataIndex={'log'}/>
            <Column title={'Sub log'} dataIndex={'sub_log'}/>
            <Column title={'Length'} dataIndex={'length'} align={'right'}/>
            <Column title={'Width'} dataIndex={'width'} align={'right'}/>
            <Column title={'Sheets'} dataIndex={'sheets'} align={'right'}/>
            <Column title={'m²'} dataIndex={'square_meter'} align={'right'}/>
            <Column width={100} align={'right'} render={(record) => (
                <div className={'flex justify-end'}>
                    <Tooltip title={'Print label'}>
                        <Button type={'text'} size={'small'} aria-label={'Print label'} onClick={() => print(record.id)}
                                icon={<LuPrinter className={'text-stone-500'}/>}/>
                    </Tooltip>
                    <TlaEdit data={record} link={'/app/wood/form'}/>
                    <TlaConfirm title={`record ${record.number}`} callBack={() => remove(record.id)}/>
                </div>
            )}/>
        </TlaTableWrapper>
    )
}

WoodTable.propTypes = {
    wood: PropTypes.object,
    loading: PropTypes.bool,
    onPageChange: PropTypes.func.isRequired,
    onRefresh: PropTypes.func,
    filter: PropTypes.node,
    extra: PropTypes.node,
}
