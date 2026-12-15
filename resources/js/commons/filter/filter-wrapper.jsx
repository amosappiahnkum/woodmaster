import PropTypes from 'prop-types'
import {Button, Form} from 'antd'
import dayjs from 'dayjs'

const dateFormat = 'YYYY-MM-DD'

// The date range picker's value for a filter that has startDate/endDate.
export const dateRange = ({startDate, endDate}) =>
    startDate ? [dayjs(startDate, dateFormat), dayjs(endDate, dateFormat)] : []

// Turns the form's `date` range into startDate/endDate text (null when empty).
export const withDates = ({date, ...values}) => ({
    ...values,
    startDate: date?.length ? dayjs(date[0]).format(dateFormat) : null,
    endDate: date?.length ? dayjs(date[1]).format(dateFormat) : null,
})

/**
 * One row of filter fields with Apply and Clear. `initialValue` is the filter in use
 * (with `date` as a range), `empty` the filter Clear goes back to.
 */
export default function FilterWrapper({onFilter, loading, children, initialValue, empty}) {
    const [form] = Form.useForm()

    return (
        <Form form={form} layout={'inline'} initialValues={initialValue} onFinish={(values) => onFilter(withDates(values))}
              className={'!gap-y-2 [&_.ant-form-item]:!me-2'}>
            {children}
            <div className={'flex gap-2'}>
                <Button htmlType={'submit'} type={'primary'} ghost loading={loading}>Apply</Button>
                {empty &&
                    <Button type={'text'} onClick={() => {
                        form.setFieldsValue({...empty, date: []})
                        onFilter(empty)
                    }}>Clear</Button>}
            </div>
        </Form>
    )
}

FilterWrapper.propTypes = {
    onFilter: PropTypes.func.isRequired,
    loading: PropTypes.bool,
    children: PropTypes.any,
    initialValue: PropTypes.object,
    empty: PropTypes.object,
}
