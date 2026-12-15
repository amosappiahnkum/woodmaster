import PropTypes from 'prop-types'
import {Button, Card, Form} from "antd";
import {FiFilter} from "react-icons/fi";
import dayjs from "dayjs";

const dateFormat = 'YYYY-MM-DD'

// The date range picker's value for a filter that has startDate/endDate.
export const dateRange = ({startDate, endDate}) =>
    startDate ? [dayjs(startDate, dateFormat), dayjs(endDate, dateFormat)] : []

/**
 * Filter card. On "Filter", calls onFilter with the form's values, the date range as
 * startDate/endDate text (null when empty). The list shows the loading.
 */
function FilterWrapper({onFilter, loading, children, initialValue}) {
    const [form] = Form.useForm()

    const onFinish = ({date, ...values}) => {
        const range = date?.length ? date : null
        onFilter({
            ...values,
            startDate: range ? dayjs(range[0]).format(dateFormat) : null,
            endDate: range ? dayjs(range[1]).format(dateFormat) : null,
        })
    }

    return (
        <Form form={form} onFinish={onFinish} layout={'vertical'} initialValues={initialValue}>
            <Card title={'Filter'} size={'small'} extra={[
                <Button key={'filter'} icon={<FiFilter/>} loading={loading} htmlType={'submit'} type={'primary'}>
                    &nbsp;Filter
                </Button>
            ]}>
                {children}
            </Card>
        </Form>
    )
}

FilterWrapper.propTypes = {
    onFilter: PropTypes.func.isRequired,
    loading: PropTypes.bool,
    children: PropTypes.any,
    initialValue: PropTypes.object,
}

export default FilterWrapper
