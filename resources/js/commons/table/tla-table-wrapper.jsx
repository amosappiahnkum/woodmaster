import {useEffect, useState} from 'react'
import PropTypes from 'prop-types'
import {Pagination, Table} from 'antd'
import RefreshButton from '../refresh-button'
import {withDefaults} from '../../utils'

/**
 * A list with pages, in a bordered panel. The screen loads the data: it gets the page
 * number through onPageChange, passes `loading` while it fetches, and onRefresh adds a
 * Refresh button. `filterExtra` sits under the toolbar (filters for this list).
 */
export default function TlaTableWrapper(props) {
    const {
        meta, data, loading, onPageChange, onRefresh, children, numberColumn, hasSelection,
        extra, filterExtra, setSelectedRows, rowSelectionActions, onRow, empty,
    } = withDefaults(props, defaultProps)
    const [selectedRowKeys, setSelectedRowKeys] = useState([])

    // New rows (after a move, delete, log change or another page): start a new selection.
    useEffect(() => {
        setSelectedRowKeys([])
        setSelectedRows?.([])
    }, [data])

    const rowSelection = {
        selectedRowKeys,
        onChange: (keys) => {
            setSelectedRows?.(keys)
            setSelectedRowKeys(keys)
        },
    }

    const pages = (
        <Pagination size={'small'} current={meta.current_page} pageSize={meta.per_page} total={meta.total || 0}
                    onChange={onPageChange} showSizeChanger={false} hideOnSinglePage/>
    )

    return (
        <section className={'overflow-hidden rounded-lg border border-line bg-white'}>
            <div className={'flex min-h-[52px] flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-2'}>
                <div className={'flex flex-wrap items-center gap-3'}>
                    <span className={'tabular text-[13px] text-muted'}>
                        {meta.total ? `${meta.from}–${meta.to} of ${meta.total}` : 'No records'}
                    </span>
                    {rowSelectionActions}
                </div>
                <div className={'flex flex-wrap items-center gap-2'}>
                    {extra}
                    {pages}
                    {onRefresh && <RefreshButton onClick={onRefresh} loading={loading}/>}
                </div>
            </div>
            {filterExtra && <div className={'border-b border-line bg-stone-50/60 px-4 py-2.5'}>{filterExtra}</div>}
            <Table rowSelection={hasSelection ? rowSelection : null} pagination={false} size={'middle'}
                   loading={loading} dataSource={data} scroll={{x: 'max-content'}} rowKey={'id'} onRow={onRow}
                   locale={{emptyText: <div className={'py-10 text-muted'}>{loading ? ' ' : empty}</div>}}>
                {numberColumn &&
                    <Table.Column width={56} title={'#'} className={'text-muted'}
                                  render={(text, record, index) => `${index + (meta.from || 1)}.`}/>}
                {/* Columns must be direct children: antd treats any wrapper as a column group. */}
                {children}
            </Table>
            {meta.total > meta.per_page &&
                <div className={'flex justify-end border-t border-line px-4 py-2.5'}>{pages}</div>}
        </section>
    )
}

const defaultProps = {
    meta: {from: 0, to: 0, total: 0},
    data: [],
    loading: false,
    numberColumn: true,
    hasSelection: false,
    empty: 'Nothing here yet',
}

TlaTableWrapper.propTypes = {
    meta: PropTypes.object,
    data: PropTypes.array,
    loading: PropTypes.bool,
    onPageChange: PropTypes.func.isRequired,
    onRefresh: PropTypes.func,
    children: PropTypes.any,
    hasSelection: PropTypes.bool,
    numberColumn: PropTypes.bool,
    extra: PropTypes.any,
    filterExtra: PropTypes.any,
    rowSelectionActions: PropTypes.any,
    setSelectedRows: PropTypes.func,
    onRow: PropTypes.func,
    empty: PropTypes.node,
}
