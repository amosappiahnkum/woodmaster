import {useEffect, useState} from 'react'
import {Button, Empty, Space, Table} from 'antd'
import {useDispatch, useSelector} from "react-redux";
import TlaTableWrapper from "../../commons/table/tla-table-wrapper";
import {useOutletContext} from 'react-router'
import TlaEdit from "../../commons/tla-edit";
import TlaConfirm from "../../commons/TlaConfirm";
import {TlaError, TlaSuccess} from "../../utils/messages";
import {useNavigate} from "react-router-dom";
import FilterPallets from "./filter-pallets";
import TlaAddNew from "../../commons/tla-add-new";
import LoadError from "../../commons/load-error";
import RefreshButton from "../../commons/refresh-button";
import {useDeletePalletMutation, useGetPalletsQuery} from "../../store/pallets-api";
import {errorMessage, fresh} from "../../store/api";
import {setPalletFilter} from "../../store";

const {Column} = Table

export default function AllPallets() {
    const dispatch = useDispatch()
    const filter = useSelector((state) => state.palletFilter)
    const [page, setPage] = useState(1)
    const {data: pallets, error, isLoading, isFetching, refetch} = useGetPalletsQuery({...filter, page}, fresh)
    const [deletePallet] = useDeletePalletMutation()
    const {setPageInfo} = useOutletContext();
    const navigate = useNavigate()
    const data = pallets?.data ?? []

    useEffect(() => {
        setPageInfo({title: 'Pallets', addLink: '/app/pallets/form', buttonText: 'Pallet'})
    }, [])

    const applyFilter = (values) => {
        setPage(1)
        dispatch(setPalletFilter(values))
    }

    const Details = ({id}) => ({
        onClick: () => navigate(`/app/pallets/${id}/details`),
    })

    return (
        <div className={'pb-10'}>
            <FilterPallets filter={filter} onFilter={applyFilter} loading={isFetching}/>
            {error && !isFetching && <LoadError what={'the pallets'} error={error} onRetry={refetch}/>}
            {!isLoading && !error && data.length === 0 &&
                <div className={'bg-white p-4 mt-2'}>
                    <Empty description={'No pallets'}/>
                    <div className={'flex justify-center'}><RefreshButton onClick={refetch} loading={isFetching}/></div>
                </div>}
            {(isLoading || data.length > 0) &&
                <TlaTableWrapper data={data} meta={pallets?.meta} loading={isFetching}
                                 onPageChange={setPage} onRefresh={refetch}>
                    <Column className={'cursor-pointer'} onCell={Details} title="pallet #" dataIndex={'pallet_number'}/>
                    <Column className={'cursor-pointer'} onCell={Details} title="thickness" dataIndex={'thickness'}/>
                    <Column className={'cursor-pointer'} onCell={Details} title="quality" dataIndex={'quality'}/>
                    <Column className={'cursor-pointer'} onCell={Details} title="species" dataIndex={'species'}/>
                    <Column className={'cursor-pointer'} onCell={Details} title="date created"
                            dataIndex={'custom_created_date'}/>
                    <Column className={'cursor-pointer'} onCell={Details} title="square meter"
                            dataIndex={'square_meter'}/>
                    <Column className={'cursor-pointer'} title="Logs" render={({id, logs_count, pallet_logs}) => (
                        <Space>
                            {logs_count}
                            <TlaAddNew link={`${id}/logs`} data={pallet_logs}>
                                <Button size={'small'}>
                                    View
                                </Button>
                            </TlaAddNew>
                        </Space>
                    )}/>
                    <Column className={'cursor-pointer'} onCell={Details} title="woods" dataIndex={'wood_count'}/>
                    <Column className={'cursor-pointer'} onCell={Details} title="total sheets"
                            dataIndex={'total_sheets'}/>
                    <Column className={'cursor-pointer'} title="Action" render={(value) => (
                        <Space>
                            <TlaEdit icon
                                     data={{
                                         ...value,
                                         log: value?.pallet_logs.length > 0 ? value?.pallet_logs[value.pallet_logs.length - 1].log_number : ''
                                     }}
                                     link={'form'} type={'text'}/>
                            <TlaConfirm title={'Pallet'} callBack={() => deletePallet(value.id).unwrap()
                                .then(() => TlaSuccess('Pallet Deleted'))
                                .catch((err) => TlaError(errorMessage(err, 'Pallet not deleted')))}/>
                        </Space>
                    )}/>
                </TlaTableWrapper>}
        </div>
    )
}
