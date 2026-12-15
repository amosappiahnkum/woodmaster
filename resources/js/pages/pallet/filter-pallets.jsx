import PropTypes from 'prop-types'
import {Col, DatePicker, Form, Input, Row} from "antd";
import FilterWrapper, {dateRange} from "../../commons/filter/filter-wrapper";
import TlaSelect from "../../commons/tla/TlaSelect";
import {thicknesses} from "../../utils";
import {useCommons} from "../../store/session-api";

export default function FilterPallets({filter, onFilter, loading}) {
    const {species, logNumbers, qualities} = useCommons()

    return (
        <FilterWrapper initialValue={{...filter, date: dateRange(filter)}} onFilter={onFilter} loading={loading}>
            <Row gutter={10}>
                <Col span={3} xs={24} sm={24} md={3} lg={3} xl={3}>
                    <Form.Item
                        label={"Pallet Number"}
                        name={'pallet_number'}>
                        <Input size={'large'}/>
                    </Form.Item>
                </Col>
                <Col span={3} xs={24} sm={24} md={3} lg={3} xl={3}>
                    <TlaSelect hasAll name={'log_number'} optionKey={'self'} options={logNumbers} label={'Log Number'}/>
                </Col>
                <Col span={3} xs={24} sm={24} md={3} lg={3} xl={3}>
                    <TlaSelect hasAll name={'species_id'} optionKey={'name'} options={species} label={'species'}/>
                </Col>
                <Col span={4} xs={24} sm={24} md={4} lg={4} xl={4}>
                    <TlaSelect hasAll name={'quality_id'} optionKey={'name'} options={qualities} label={'qualities'}/>
                </Col>
                <Col span={4} xs={24} sm={24} md={4} lg={4} xl={4}>
                    <TlaSelect hasAll name={'thickness'} optionKey={'name'} options={thicknesses} label={'thickness'}/>
                </Col>
                <Col span={6} xs={24} sm={24} md={6} lg={6} xl={6}>
                    <Form.Item label={'Date'} name={'date'}>
                        <DatePicker.RangePicker size={'large'}/>
                    </Form.Item>
                </Col>
            </Row>
        </FilterWrapper>
    )
}

FilterPallets.propTypes = {
    filter: PropTypes.object.isRequired,
    onFilter: PropTypes.func.isRequired,
    loading: PropTypes.bool,
}
