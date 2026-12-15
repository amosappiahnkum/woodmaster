import {Button, Col, Form, Input, Row, Spin} from 'antd'
import {useLocation, useNavigate} from "react-router-dom";
import {TlaError, TlaSuccess} from "../../utils/messages";
import {TlaModal} from "../../commons/pop-ups/tla-modal";
import {useAddSpeciesMutation, useUpdateSpeciesMutation} from "../../store/species-api";
import {errorMessage} from "../../store/api";

export default function SpeciesForm() {
    const [addSpecie, adding] = useAddSpeciesMutation()
    const [updateSpecie, updating] = useUpdateSpeciesMutation()
    const loading = adding.isLoading || updating.isLoading
    const [form] = Form.useForm();

    const navigate = useNavigate()

    const {state} = useLocation()

    const formValues = {
        id: 0,
        ...state?.data
    }

    const onFinish = (values) => {
        (values.id === 0 ? addSpecie : updateSpecie)(values).unwrap().then(() => {
            TlaSuccess();
            navigate(-1);
        }).catch((error) => {
            // Stay open, so the name can be corrected (e.g. it already exists).
            TlaError(errorMessage(error, 'Species not saved. Try again.'))
        });
    }

    return (
        <TlaModal title={(formValues.id === 0 ? 'New' : 'Edit') + ' Species'} width={400}>
            <Spin spinning={loading} description={'Please Wait'}>
                <Form layout={'vertical'} form={form} initialValues={formValues} onFinish={onFinish}
                      title={`${(formValues.id === 0 ? "New" : "Edit")} Species`}>
                    <Row gutter={10}>
                        <Col span={24}>
                            <Form.Item name="name" label="name"
                                       rules={[{
                                           required: true, message: 'Required'
                                       }]}>
                                <Input size={'large'}/>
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

