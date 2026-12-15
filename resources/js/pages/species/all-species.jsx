import {useState} from 'react'
import {Button, Table} from 'antd'
import {Link, useLocation} from 'react-router-dom'
import {LuPlus} from 'react-icons/lu'
import PageHeader from '../../commons/page-header'
import TlaTableWrapper from '../../commons/table/tla-table-wrapper'
import TlaEdit from '../../commons/tla-edit'
import LoadError from '../../commons/load-error'
import {useCan} from '../../store/session-api'
import {useGetSpeciesQuery} from '../../store/species-api'
import {fresh} from '../../store/api'

const {Column} = Table

export default function AllSpecies() {
    const location = useLocation()
    const canAdd = useCan('add-pallet')
    const [page, setPage] = useState(1)
    const {data: species, error, isFetching, refetch} = useGetSpeciesQuery(page, fresh)

    return (
        <>
            <PageHeader title={'Species'} description={'The wood species a pallet can be made of.'}
                        actions={canAdd &&
                            <Link to={'/app/species/form'} state={{background: location}}>
                                <Button type={'primary'} icon={<LuPlus/>}>New species</Button>
                            </Link>}/>
            {error && !isFetching && <LoadError what={'the species'} error={error} onRetry={refetch}/>}
            <div className={'max-w-2xl'}>
                <TlaTableWrapper data={species?.data} meta={species?.meta} loading={isFetching}
                                 onPageChange={setPage} onRefresh={refetch} empty={'No species yet'}>
                    <Column title={'Name'} dataIndex={'name'} render={(v) => <span className={'font-medium'}>{v}</span>}/>
                    <Column width={64} align={'right'} render={(value) => <TlaEdit data={value} link={'/app/species/form'}/>}/>
                </TlaTableWrapper>
            </div>
        </>
    )
}
