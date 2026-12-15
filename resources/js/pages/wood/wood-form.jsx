import {useEffect, useRef, useState} from 'react'
import PropTypes from 'prop-types'
import {Button, Card, Checkbox, Col, Form, Input, InputNumber, Row, Space} from 'antd'
import {TlaError, TlaSuccess, TlaWarning} from "../../utils/messages";
import {FiPrinter} from "react-icons/fi";
import {RiFileExcel2Line} from "react-icons/ri";
import CalibratePrinterButton from "./calibrate-printer-button";
import {downloadPalletReport, useAddWoodMutation} from "../../store/wood-api";
import {errorMessage} from "../../store/api";

export default function WoodForm(props) {
    const [loading, setLoading] = useState(false)
    const [printing, setPrinting] = useState(false)
    const [form] = Form.useForm();
    const [addWood] = useAddWoodMutation()
    const {id, palletNumber, totalWoods, logId, subLog, logsLoading, onSubLogMissing} = props
    const lengthInputRef = useRef(null)
    const widthInputRef = useRef(null)
    const sheetsInputRef = useRef(null)
    const formValues = {
        id: 0,
        parcel: 'NULL',
        print_barcode: true
    }

    const startPrinting = (excel = false) => {
        setPrinting(true)
        downloadPalletReport(id, palletNumber, excel)
            .catch(() => TlaError('The report could not be made. Try again.'))
            .finally(() => setPrinting(false))
    }

    const submit = (values) => {
        // Enter pressed again while the previous record is still saving.
        if (loading) return

        if (logsLoading || !logId) {
            TlaError('This pallet has no log selected yet. Choose a log in Pallet Info.')
            return
        }
        if (!subLog.trim()) {
            onSubLogMissing()
            TlaError('Enter a sub log in Pallet Info first.')
            return
        }

        setLoading(true)
        const formData = new FormData();

        for (const key in values) {
            if (Object.prototype.hasOwnProperty.call(values, key)) {
                formData.append(key, values[key]);
            }
        }

        formData.append('pallet_log_id', logId);
        formData.append('sub_log', subLog.trim());
        addWood({palletId: id, formData}).unwrap().then((record) => {
            setLoading(false)
            lengthInputRef.current?.focus({cursor: 'all'})
            if (record.print_error) {
                TlaWarning(`Record saved, but the label was not printed: ${record.print_error}`)
            } else {
                TlaSuccess();
            }
        }).catch((error) => {
            setLoading(false)
            TlaError(errorMessage(error, 'Record not saved. Try again.'))
        });
    };

    useEffect(() => {
        if (lengthInputRef.current) {
            lengthInputRef.current.focus({
                cursor: 'all',
            });
        }
    }, []);

    return (
        <Card title={'ADD RECORD'} size={'small'} extra={[
            <Space key={'actions'}>
                <CalibratePrinterButton key={'calibrate'}/>
                <Button
                    color={'primary'}
                    variant={'outlined'}
                    disabled={totalWoods === 0}
                    loading={printing}
                    onClick={() => {startPrinting(true)}}
                    key={'excel'} icon={<RiFileExcel2Line/>}>Excel</Button>
                <Button
                    danger
                    disabled={totalWoods === 0}
                    loading={printing}
                    onClick={() => {startPrinting(false)}}
                    key={'print'} icon={<FiPrinter/>}>Print</Button>
            </Space>
        ]}>
            <Form form={form} preserve onFinish={submit} initialValues={formValues} layout="vertical">
                <Row gutter={10}>
                    <Col span={4}>
                        <Form.Item name="length"
                                   label="length"
                                   rules={[
                                       {
                                           required: true,
                                           message: 'Required'
                                       },
                                       {
                                           pattern: /^\s*\d+(\.\d+)?\s*$/,
                                           message: 'Enter a number'
                                       }
                                   ]}>
                            <Input onPressEnter={(e) => {
                                e.target.value !== '' &&
                                widthInputRef.current.focus({cursor: 'all'})
                            }}
                                   ref={lengthInputRef} size={'large'}/>
                        </Form.Item>
                    </Col>
                    <Col span={4}>
                        <Form.Item name="width" label="width"
                                   rules={[
                                       {
                                           required: true,
                                           message: 'Required'
                                       }
                                   ]}>
                            <InputNumber onPressEnter={(e) => {
                                e.target.value !== '' &&
                                sheetsInputRef.current.focus({cursor: 'all'})
                            }}
                                         ref={widthInputRef} size={'large'}/>
                        </Form.Item>
                    </Col>
                    <Col span={4}>
                        <Form.Item name="sheets" label="sheets"
                                   rules={[
                                       {
                                           required: true,
                                           message: 'Required'
                                       }
                                   ]}>
                            <InputNumber ref={sheetsInputRef} size={'large'}/>
                        </Form.Item>
                    </Col>
                    <Col span={4} className={'pt-7'}>
                        <Form.Item>
                            <Button loading={loading} size={"large"}
                                    block
                                    type="primary"
                                    className={'btn-primary'} htmlType="submit">
                                Submit
                            </Button>
                        </Form.Item>
                    </Col>
                    <Col span={4} className={'pt-7'}>
                        <Form.Item name="print_barcode" valuePropName="checked">
                            <Checkbox>Print Barcode</Checkbox>
                        </Form.Item>
                        <Form.Item hidden name="id" label="ID"
                                   rules={[
                                       {
                                           required: true,
                                           message: 'Required'
                                       }
                                   ]}>
                            <Input size={'large'}/>
                        </Form.Item>
                    </Col>
                </Row>
            </Form>
        </Card>
    )
}

WoodForm.propTypes = {
    id: PropTypes.any.isRequired,
    totalWoods: PropTypes.number.isRequired,
    palletNumber: PropTypes.any.isRequired,
    logId: PropTypes.number,
    subLog: PropTypes.string.isRequired,
    logsLoading: PropTypes.bool,
    onSubLogMissing: PropTypes.func.isRequired,
}

