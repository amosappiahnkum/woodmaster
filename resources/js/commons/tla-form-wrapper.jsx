import React, { useState } from "react";
import { Button, Form, Spin } from "antd";
import { useNavigate } from "react-router-dom";
import { TlaModal } from "./pop-ups/tla-modal";
import PropTypes from "prop-types";
import CloseModal from "./close-modal";
import { TlaError, TlaSuccess } from "../utils/messages";
import { errorMessage } from "../store/api";
import { withDefaults } from '../utils/index'

function TlaFormWrapper(props) {
    props = withDefaults(props, defaultProps)
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false)
    const {onSubmit, initialValues, formTitle, children, file, width, customForm} = props;

    const submit = (values) => {
        setLoading(true)
        const formData = new FormData();
        values.id !== 0 && formData.append("_method", "PUT");
        file !== null ? formData.append('file', file) : ''

        for (const key in values) {
            if (Object.prototype.hasOwnProperty.call(values, key)) {
                formData.append(key, values[key]);
            }
        }

        // onSubmit: a store mutation (has unwrap) or a function returning a promise.
        const request = onSubmit(formData)
        Promise.resolve(request?.unwrap ? request.unwrap() : request).then(() => {
            setLoading(false)
            TlaSuccess();
            customForm ? customForm.resetFields() : form.resetFields();
            navigate(-1);
        }).catch((error) => {
            setLoading(false)
            TlaError(errorMessage(error, 'Not saved. Try again.'))
        });
    };

    return (
        <TlaModal title={ formTitle } width={ width }>
            <Spin spinning={loading} description={'Please Wait'}>
                <Form
                    form={ customForm ? customForm : form }
                    onFinish={ (values) => {
                        submit(values)
                    } }
                    layout="vertical"
                    name="createForm"
                    initialValues={ initialValues }>
                    { children }
                    <Form.Item>
                        <div align={ "right" } className={ 'flex gap-x-2 justify-end' }>
                            <CloseModal/>
                            <Button size={ "large" }
                                    block
                                    type="primary"
                                    className={ 'btn-primary' } htmlType="submit">
                                Submit
                            </Button>
                        </div>
                    </Form.Item>
                </Form>
            </Spin>
        </TlaModal>
    );
}

const defaultProps = {
    file: null,
    customForm: null,
    width: 520
}

TlaFormWrapper.propTypes = {
    initialValues: PropTypes.object,
    submitValues: PropTypes.object,
    formTitle: PropTypes.any,
    onSubmit: PropTypes.func,
    file: PropTypes.any,
    width: PropTypes.any,
    children: PropTypes.any,
    customForm:PropTypes.any
};

export default TlaFormWrapper
