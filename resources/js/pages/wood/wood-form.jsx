import {useEffect, useRef, useState} from 'react'
import PropTypes from 'prop-types'
import {Button, Card, Checkbox, Col, Form, Input, InputNumber, Row, Space} from 'antd'
import {connect} from 'react-redux'
import {handleAddWood, handleUpdateWood} from "../../actions/wood/Action";
import {TlaError, TlaSuccess, TlaWarning} from "../../utils/messages";
import {FiPrinter} from "react-icons/fi";
import {RiFileExcel2Line} from "react-icons/ri";
import {handlePrintPalletReport} from "../../actions/pallet/Action";
import CalibratePrinterButton from "./calibrate-printer-button";

function WoodForm(props) {
    const [loading, setLoading] = useState(false)
    const [printing, setPrinting] = useState(false)
    const [form] = Form.useForm();
    const {addWood, updateWood, printReport, id, palletNumber, totalWoods, logId, subLog, logsLoading, onSubLogMissing} = props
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
        printReport(id, palletNumber, excel).then(() => setPrinting(false))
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
        (values.id === 0 ? addWood : updateWood)(formData).then((res) => {
            setLoading(false)
            lengthInputRef.current.focus({cursor: 'all'})
            if (res.data.print_error) {
                TlaWarning(`Record saved, but the label was not printed: ${res.data.print_error}`)
            } else {
                TlaSuccess();
            }
        }).catch((error) => {
            setLoading(false)
            TlaError(error.response?.data?.message ?? 'Record not saved')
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
    addWood: PropTypes.func.isRequired,
    id: PropTypes.any.isRequired,
    totalWoods: PropTypes.number.isRequired,
    palletNumber: PropTypes.any.isRequired,
    printReport: PropTypes.func.isRequired,
    updateWood: PropTypes.func.isRequired,
    logId: PropTypes.number,
    subLog: PropTypes.string.isRequired,
    logsLoading: PropTypes.bool,
    onSubLogMissing: PropTypes.func.isRequired,
}

const mapStateToProps = (state) => ({
    totalWoods: state.woodReducer.woods.data.length
})
const mapDispatchToProps = (dispatch) => ({
    addWood: (payload) => dispatch(handleAddWood(payload)),
    updateWood: (payload) => dispatch(handleUpdateWood(payload)),
    printReport: (id, palletNumber, excel) => dispatch(handlePrintPalletReport(id, palletNumber, excel))
})

export default connect(mapStateToProps, mapDispatchToProps)(WoodForm)
