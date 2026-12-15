import {useState} from 'react'
import PropTypes from 'prop-types'
import {Card, Table} from 'antd'
import TlaPagination from "./TlaPagination";
import RefreshButton from "../refresh-button";
import { withDefaults } from '../../utils/index'

/**
 * A list with pages. The screen loads the data: it gets the page number through
 * onPageChange, passes `loading` while it fetches, and onRefresh adds a Refresh button.
 */
function TlaTableWrapper(props) {
    const {
                             meta,
                             data,
                             loading,
                             onPageChange,
                             onRefresh,
                             children,
                             numberColumn,
                             numberColumnTitle,
                             hasSelection,
                             extra,
                             filterExtra,
                             setSelectedRows,
                             rowSelectionActions
                         } = withDefaults(props, defaultProps)
    const [selectedRowKeys, setSelectedRowKeys] = useState([]);
    const onSelectChange = (newSelectedRowKeys) => {
        setSelectedRows(newSelectedRowKeys);
        setSelectedRowKeys(newSelectedRowKeys);
    };

    const rowSelection = {
        selectedRowKeys,
        onChange: onSelectChange,
    };

    return (

        <Card>
            <TlaPagination filterExtra={filterExtra}
                           rowSelectionActions={rowSelectionActions} meta={meta}
                           extra={(onRefresh || extra) &&
                               <div className={'flex items-center gap-2'}>
                                   {extra}
                                   {onRefresh && <RefreshButton onClick={onRefresh} loading={loading}/>}
                               </div>}
                           loadData={onPageChange}>
                <Table rowSelection={hasSelection ? rowSelection : null} pagination={false}
                       loading={loading} dataSource={data} scroll={{x: 50}} rowKey={'id'}>
                    {
                        numberColumn &&
                        <Table.Column
                            width={50}
                            title={numberColumnTitle}
                            render={(text, record, index) => {
                                let number = index + meta.from
                                return <>{`${number++}.`}</>
                            }}/>
                    }
                    {/* Columns must be direct children: antd treats any wrapper as a column group. */}
                    {children}
                </Table>
            </TlaPagination>
        </Card>
    )
}


const defaultProps = {
    meta: {
        from: 0,
        to: 0,
        total: 0
    },
    data: [],
    loading: false,
    numberColumnTitle: '#',
    numberColumn: true,
    hasSelection: false,
}

TlaTableWrapper.propTypes = {
    meta: PropTypes.object.isRequired,
    data: PropTypes.array.isRequired,
    loading: PropTypes.bool,
    onPageChange: PropTypes.func.isRequired,
    onRefresh: PropTypes.func,
    children: PropTypes.any,
    hasSelection: PropTypes.bool,
    numberColumnTitle: PropTypes.string,
    numberColumn: PropTypes.bool,
    extra: PropTypes.any,
    filterExtra: PropTypes.any,
    rowSelectionActions: PropTypes.any,
    setSelectedRows: PropTypes.func
}


export default TlaTableWrapper
