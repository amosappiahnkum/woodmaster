import {Button, Col, DatePicker, Form, Input, Row, Select, Spin} from 'antd'
import {useLocation, useNavigate} from "react-router-dom";
import {TlaError, TlaSuccess} from "../../utils/messages";
import {TlaModal} from "../../commons/pop-ups/tla-modal";
import {thicknesses} from "../../utils";
import dayjs from "dayjs";
import {useCommons} from "../../store/session-api";
import {useAddPalletMutation, useUpdatePalletMutation} from "../../store/pallets-api";
import {errorMessage} from "../../store/api";

export default function PalletForm() {
    const {species, qualities} = useCommons()
    const [addPallet, adding] = useAddPalletMutation()
    const [updatePallet, updating] = useUpdatePalletMutation()
    const loading = adding.isLoading || updating.isLoading
    const [form] = Form.useForm();

    const navigate = useNavigate()

    const {state} = useLocation()

    const formValues = {
        id: 0,
        pallet_number: null,
        ...state?.data,
        custom_created_date: state?.data ? dayjs(state.data.custom_created_date) : null,

    }

    const onFinish = (values) => {
        (values.id === 0 ? addPallet : updatePallet)(values).unwrap().then((pallet) => {
            TlaSuccess();
            navigate(`/app/pallets/${pallet.id}/details`)
        }).catch((error) => {
            TlaError(errorMessage(error, 'Pallet not saved. Try again.'))
        });
    }

    return (
        <TlaModal title={(formValues.id === 0 ? 'New' : 'Edit') + ' Pallet'} width={520}>
            <Spin spinning={loading} description={'Please Wait'}>
                <Form layout={'vertical'} form={form} initialValues={formValues} onFinish={onFinish}
                      title={`${(formValues.id === 0 ? "New" : "Edit")} Pallet`}>
                    <Row gutter={10}>
                        <Col span={formValues.id === 0 ? 24 : 12}>
                            <Form.Item name="pallet_number" label="pallet number"
                                       rules={[{
                                           required: true, message: 'Required'
                                       }]}>
                                <Input size={'large'}/>
                            </Form.Item>
                        </Col>
                        {
                            formValues.id !== 0 &&
                            <Col span={12}>
                                <Form.Item name="custom_created_date" label="Date"
                                           rules={[{
                                               required: true, message: 'Required'
                                           }]}>
                                    <DatePicker className={'!w-full'} size={'large'}/>
                                </Form.Item>
                            </Col>
                        }
                        <Col span={12}>
                            <Form.Item name="log" label="log"
                                       rules={[{
                                           required: true, message: 'Required'
                                       }]}>
                                <Input size={'large'}/>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item name="thickness"
                                       rules={[{
                                           required: true, message: 'Required'
                                       }]}
                                       label="Thickness">
                                <Select size={'large'} showSearch>
                                    {
                                        thicknesses.map(({id, name}) => (
                                            <Select.Option key={id} value={id}>{name}</Select.Option>
                                        ))
                                    }
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item rules={[{
                                required: true, message: 'Required'
                            }]} name="quality_id" label="Quality">
                                <Select size={'large'} showSearch>
                                    {qualities.map(({id, name}) => (
                                        <Select.Option key={id} value={id}>{name}</Select.Option>))}
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item rules={[{
                                required: true, message: 'Required'
                            }]} name="species_id" label="Species">
                                <Select size={'large'} showSearch>
                                    {species.map(({id, name}) => (
                                        <Select.Option key={id} value={id}>{name}</Select.Option>))}
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={24}>
                            <div>
                                <Button size={"large"}
                                        block
                                        type="primary"
                                        className={'btn-primary'} htmlType="submit">
                                    Submit
                                </Button>
                            </div>
                            <Form.Item hidden name="id" label="ID"
                                       rules={[{
                                           required: true, message: 'Required'
                                       }]}>
                                <Input size={'large'}/>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>
            </Spin>
        </TlaModal>
    )
}

