// "Kwame Mensah" -> "KM", "Ama" -> "A".
export const getInitials = (name) => {
    const words = (name ?? '').trim().split(/\s+/).filter(Boolean)
    if (words.length === 0) return '?'
    return (words[0][0] + (words.length > 1 ? words.at(-1)[0] : '')).toUpperCase()
}

export const completeExport = (data, filename = 'report') => {
    const extension = data.type.split('/')[1] === 'pdf' ? 'pdf' : 'xlsx';
    if (extension === 'pdf') {
        // The PDF is made on the server; here it is only printed. One hidden frame is reused,
        // and the last PDF let go, so printing many reports does not keep them all in memory.
        document.getElementById('print-frame')?.remove()
        if (completeExport.url) URL.revokeObjectURL(completeExport.url)
        completeExport.url = URL.createObjectURL(new Blob([data], {type: 'application/pdf'}))

        const iframe = document.createElement('iframe')
        iframe.id = 'print-frame'
        iframe.style.display = 'none'
        iframe.onload = () => setTimeout(() => {
            iframe.focus()
            iframe.contentWindow.print()
        }, 1)
        iframe.src = completeExport.url
        document.body.appendChild(iframe)
    } else {
        const link = document.createElement('a')
        link.href = URL.createObjectURL(new Blob([data]))
        link.download = `${filename}.${extension}`
        document.body.appendChild(link)
        link.click()
        link.remove()
        setTimeout(() => URL.revokeObjectURL(link.href), 10000)
    }
}

export const thicknesses = [
    {
        id: '0.5mm',
        name: '0.5mm'
    },
    {
        id: '0.53mm',
        name: '0.53mm'
    },
    {
        id: '0.55mm',
        name: '0.55mm'
    },
    {
        id: '0.6mm',
        name: '0.6mm'
    },
    {
        id: '1mm',
        name: '1mm'
    },
    {
        id: '1.4mm',
        name: '1.4mm'
    },
    {
        id: '1.5m',
        name: '1.5m'
    },
    {
        id: '1.6mm',
        name: '1.6mm'
    },
    {
        id: '1.8mm',
        name: '1.8mm'
    },
    {
    id: '2.3mm',
	name: '2.3mm'
    },
    {
        id: '2.4mm',
        name: '2.4mm'
    }

]

// React 19 ignores `defaultProps` on function components. This gives the same
// behaviour: any prop that is undefined falls back to its default value.
export const withDefaults = (props, defaults) => {
    const result = { ...props }
    for (const key of Object.keys(defaults)) {
        if (result[key] === undefined) result[key] = defaults[key]
    }
    return result
}
