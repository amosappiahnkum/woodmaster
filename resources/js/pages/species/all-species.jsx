import {useEffect, useState} from 'react'
import {Empty, Space, Table} from 'antd'
import TlaTableWrapper from "../../commons/table/tla-table-wrapper";
import {useOutletContext} from 'react-router'
import TlaEdit from "../../commons/tla-edit";
import LoadError from "../../commons/load-error";
import RefreshButton from "../../commons/refresh-button";
import {useGetSpeciesQuery} from "../../store/species-api";
import {fresh} from "../../store/api";

const {Column} = Table

export default function AllSpecies() {
    const [page, setPage] = useState(1)
    const {data: species, error, isLoading, isFetching, refetch} = useGetSpeciesQuery(page, fresh)
    const {setPageInfo} = useOutletContext();
    const data = species?.data ?? []

    useEffect(() => {
        setPageInfo({title: 'Species', addLink: '/app/species/form', buttonText: 'Species'})
    }, [])

    return (
        <div className={'pb-10'}>
            {error && !isFetching && <LoadError what={'the species'} error={error} onRetry={refetch}/>}
            {!isLoading && !error && data.length === 0 ?
                <div className={'bg-white p-4'}>
                    <Empty description={'No species'}/>
                    <div className={'flex justify-center'}><RefreshButton onClick={refetch} loading={isFetching}/></div>
                </div> :
                <TlaTableWrapper data={data} meta={species?.meta} loading={isFetching}
                                 onPageChange={setPage} onRefresh={refetch}>
                    <Column title="Name" dataIndex={'name'}/>
                    <Column title="Action" render={(value) => (
                        <Space>
                            <TlaEdit icon data={value} link={'form'} type={'text'}/>
                        </Space>
                    )}/>
                </TlaTableWrapper>}
        </div>
    )
}
