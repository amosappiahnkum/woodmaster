import PropTypes from 'prop-types'
import {Pagination, Typography} from 'antd'
import {FiArrowLeft, FiArrowRight} from 'react-icons/fi'
import { withDefaults } from '../../utils/index'

function TlaPagination(props) {
    props = withDefaults(props, defaultProps)
    const {meta, loadData, children, showHeader, extra, rowSelectionActions, filterExtra} = props

    const PaginationC = () => (
        <Pagination
            current={meta.current_page}
            pageSize={meta.per_page}
            total={meta.total || 0}
            onChange={(page) => loadData(page)}
            showSizeChanger={false}
            showLessItems={false}
            itemRender={(page, type, original) => {
                if (type === 'prev') return <FiArrowLeft className={'mx-auto h-full'}/>
                if (type === 'next') return <FiArrowRight className={'mx-auto h-full'}/>
                return original
            }}
        />
    )
    return (
        <div>
            {
                (showHeader || extra) &&
                <div className={'flex justify-between items-center mb-2'}>
                    <Typography.Text>
                        {meta.from} - {meta.to} of {meta.total}
                    </Typography.Text>
                    {rowSelectionActions}
                    {extra}
                </div>
            }
            <hr/>
            <div className={'flex flex-wrap justify-between py-2 items-center'}>
                {filterExtra ?? <>&nbsp;</>} <PaginationC/>
            </div>
            {children}
            <div className={'flex flex-wrap justify-end py-2 items-center'}>
                <PaginationC/>
            </div>
        </div>

    )
}

const defaultProps = {
    meta: {
        from: 0,
        to: 0,
        total: 0
    },
    showHeader: true
}

TlaPagination.propTypes = {
    meta: PropTypes.object.isRequired,
    children: PropTypes.node,
    loadData: PropTypes.func.isRequired,
    showHeader: PropTypes.bool,
    rowSelectionActions: PropTypes.any,
    extra: PropTypes.any,
    filterExtra: PropTypes.any,
}

export default TlaPagination
