import {useState} from 'react'
import {Checkbox, Col, Form, Input, Row} from 'antd'
import {useLocation} from "react-router-dom";
import {useParams} from "react-router";
import TlaFormWrapper from "../../commons/tla-form-wrapper";
import TlaSelect from "../../commons/tla/TlaSelect";
import {useGetPalletLogsQuery} from "../../store/pallets-api";
import {useEditWoodLogMutation} from "../../store/wood-api";

export default function EditWoodLogForm() {
    const location = useLocation()
    const [createNew, setCreateNew] = useState(false)
    const {id} = useParams()
    const {data: palletLogs = []} = useGetPalletLogsQuery(id)
    const [editLog] = useEditWoodLogMutation()

    const {state} = useLocation()
    const [form] = Form.useForm();

    let formValues = {
        id: 0,
        create_new: false,
        ...state?.data
    }

    return (
        <TlaFormWrapper
            customForm={form}
            modal={true}
            location={location?.state.background}
            width={300}
            initialValues={formValues}
            onSubmit={editLog}
            formTitle={`Edit Log Number`}>
            <Row gutter={10}>
                <Col span={24} className={'mb-4'}>
                    <Form.Item name="create_new" valuePropName="checked" noStyle>
                        <Checkbox onChange={() => setCreateNew(!createNew)}>Create New</Checkbox>
                    </Form.Item>
                </Col>
                <Col span={24}>
                    {
                        createNew ?
                            <Form.Item rules={[
                                {required: true}
                            ]} label={'Log Number'} name={'log_number'}>
                                <Input size={'large'}/>
                            </Form.Item> :
                            <TlaSelect
                                label={'Log Number'} name={'pallet_log_id'}
                                required options={palletLogs}
                                optionKey={'log_number'}/>
                    }
                </Col>
                <Col span={8}>
                    <Form.Item hidden name={'id'}>
                        <Input/>
                    </Form.Item>
                    <Form.Item hidden name={'pallet_id'}>
                        <Input/>
                    </Form.Item>
                    <Form.Item hidden name={'sub_logs'}>
                        <Input/>
                    </Form.Item>
                </Col>
            </Row>
        </TlaFormWrapper>
    )
}

