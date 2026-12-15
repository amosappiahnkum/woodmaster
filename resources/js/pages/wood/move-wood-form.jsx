import {useState} from 'react'
import {Col, Form, Input, Row, Spin} from 'antd'
import {useLocation} from "react-router-dom";
import {useParams} from "react-router";
import TlaFormWrapper from "../../commons/tla-form-wrapper";
import TlaSelect from "../../commons/tla/TlaSelect";
import SearchPallet from "../pallet/search-pallet";
import {TlaError} from "../../utils/messages";
import {useGetPalletLogsQuery, useLazyGetPalletSubLogsQuery} from "../../store/pallets-api";
import {useMoveWoodMutation} from "../../store/wood-api";
import {errorMessage} from "../../store/api";

export default function MoveWoodForm() {
    const location = useLocation()
    const {id} = useParams()
    const {data: palletLogs = []} = useGetPalletLogsQuery(id)
    const [getPalletSubLogs, subLogs] = useLazyGetPalletSubLogsQuery()
    const palletSubLogs = subLogs.data ?? []
    const [moveWood] = useMoveWoodMutation()

    const [disabled, setDisabled] = useState(true)

    const {state} = useLocation()
    const [form] = Form.useForm();
    let formValues = {
        id: 0,
        ...state?.data
    }

    return (
        <TlaFormWrapper
            customForm={form}
            modal={true}
            location={location?.state.background}
            width={520}
            initialValues={formValues}
            onSubmit={moveWood}
            formTitle={`Move Wood(s)`}>
            <Spin spinning={subLogs.isFetching}>
                <Row gutter={10}>
                    {
                        !state?.data?.sub_logs?.length ?
                            <>
                                <Col span={8}>
                                    <TlaSelect onChange={(value) => {
                                        getPalletSubLogs(value).unwrap().then((list) => {
                                            form.resetFields(['sub_log'])
                                            setDisabled(list.length === 0)
                                        }).catch((error) => TlaError(errorMessage(error, 'Could not load the sub logs')))
                                    }}
                                               label={'Log'}
                                               name={'pallet_log_id'}
                                               required options={palletLogs}
                                               optionKey={'log_number'}/>
                                </Col>
                                <Col span={8}>
                                    <TlaSelect
                                        disabled={disabled}
                                        hasAll
                                        label={'Sub Log'}
                                        name={'sub_log'}
                                        required options={palletSubLogs}
                                        optionKey={'self'}/>
                                </Col>
                            </> :
                            <Col span={8} className={'flex items-center'}>
                                <p>Move <b>{state.data.sub_logs.length}</b> wood(s) to which pallet?</p>
                            </Col>
                    }
                    <Col span={8}>
                        <Form.Item hidden name={'id'}>
                            <Input/>
                        </Form.Item>
                        <Form.Item hidden name={'sub_logs'}>
                            <Input/>
                        </Form.Item>
                        <SearchPallet form={form}/>
                       {/* <TlaSelect
                            label={'Pallet'}
                            name={'pallet_id'}
                            required options={pallets}
                            optionKey={'pallet_number'}/>*/}
                    </Col>
                </Row>
            </Spin>
        </TlaFormWrapper>
    )
}

