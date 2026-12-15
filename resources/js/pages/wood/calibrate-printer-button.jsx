import {useState} from 'react'
import {Button, Popconfirm} from 'antd'
import {LuSettings2} from 'react-icons/lu'
import api from '../../utils/api'
import {TlaError, TlaSuccess} from '../../utils/messages'
import {errorMessage} from '../../store/api'

/**
 * Re-calibrates the label printer: needed after loading a new roll, clearing a paper jam
 * or pulling the label strip by hand.
 */
export default function CalibratePrinterButton() {
    const [loading, setLoading] = useState(false)

    const calibrate = () => {
        setLoading(true)
        api().post('/printer/calibrate')
            .then((res) => TlaSuccess(res.data.message))
            .catch((error) => TlaError(errorMessage(error, 'Printer not calibrated')))
            .finally(() => setLoading(false))
    }

    return (
        <Popconfirm
            title={'Calibrate the label printer?'}
            description={'Do this after loading a new roll or clearing a jam. The printer feeds a few blank labels.'}
            okText={'Calibrate'}
            onConfirm={calibrate}>
            <Button loading={loading} icon={<LuSettings2/>}>Calibrate printer</Button>
        </Popconfirm>
    )
}
