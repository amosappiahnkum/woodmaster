import PropTypes from 'prop-types'
import {Table} from 'antd'
import {Link, useNavigate} from 'react-router-dom'
import {LuArrowRight} from 'react-icons/lu'

const {Column} = Table

// The last pallets created, to get back to the one being worked on.
export default function NewestPallets({pallets, loading}) {
    const navigate = useNavigate()

    return (
        <section className={'overflow-hidden rounded-lg border border-line bg-white'}>
            <div className={'flex items-center justify-between border-b border-line px-4 py-3'}>
                <h2 className={'text-[14px] font-semibold'}>Newest pallets</h2>
                <Link to={'/app/pallets'} className={'inline-flex items-center gap-1 text-[13px] text-accent hover:underline'}>
                    All pallets <LuArrowRight className={'size-3.5'}/>
                </Link>
            </div>
            <Table dataSource={pallets} loading={loading} rowKey={'id'} pagination={false} size={'middle'}
                   scroll={{x: 'max-content'}} rowClassName={'row-link'}
                   onRow={({id}) => ({onClick: () => navigate(`/app/pallets/${id}/details`)})}
                   locale={{emptyText: <div className={'py-8 text-muted'}>{loading ? ' ' : 'No pallets yet'}</div>}}>
                <Column title={'Pallet'} dataIndex={'pallet_number'} render={(v) => <span className={'font-medium'}>{v}</span>}/>
                <Column title={'Species'} dataIndex={'species'}/>
                <Column title={'Quality'} dataIndex={'quality'}/>
                <Column title={'Thickness'} dataIndex={'thickness'}/>
                <Column title={'Records'} dataIndex={'wood_count'} align={'right'}/>
                <Column title={'m²'} dataIndex={'square_meter'} align={'right'}/>
                <Column title={'Created'} dataIndex={'custom_created_date'} align={'right'} className={'text-muted'}/>
            </Table>
        </section>
    )
}

NewestPallets.propTypes = {
    pallets: PropTypes.array.isRequired,
    loading: PropTypes.bool,
}
