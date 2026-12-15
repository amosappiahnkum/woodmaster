// antd's look for the whole app. The colours match resources/css/app.css.
const ink = '#1c1917'
const muted = '#6b6560'
const line = '#e7e5e4'
const accent = '#2f5d4b'

export const theme = {
    token: {
        colorPrimary: accent,
        colorLink: accent,
        colorText: ink,
        colorTextSecondary: muted,
        colorTextDescription: muted,
        colorBorder: '#d6d3d1',
        colorBorderSecondary: line,
        colorBgLayout: '#f5f5f3',
        colorError: '#b42318',
        colorWarning: '#b54708',
        colorSuccess: '#2f6f4e',
        fontFamily: '"Segoe UI", system-ui, -apple-system, Roboto, "Helvetica Neue", Arial, sans-serif',
        fontSize: 14,
        borderRadius: 6,
        borderRadiusLG: 8,
        controlHeight: 34,
        controlHeightLG: 40,
        boxShadow: '0 6px 24px rgba(28, 25, 23, 0.10)',
        boxShadowSecondary: '0 6px 24px rgba(28, 25, 23, 0.10)',
        wireframe: false,
    },
    components: {
        Button: {primaryShadow: 'none', defaultShadow: 'none', dangerShadow: 'none', fontWeight: 500},
        Table: {
            headerBg: '#fafaf9',
            headerColor: muted,
            headerSplitColor: 'transparent',
            rowHoverBg: '#f7f7f5',
            rowSelectedBg: '#edf3ef',
            rowSelectedHoverBg: '#e4ede7',
            cellPaddingBlock: 10,
            cellPaddingInline: 12,
            borderColor: line,
        },
        Card: {headerFontSize: 14},
        Tabs: {horizontalMargin: '0 0 12px 0'},
        Form: {labelColor: muted, verticalLabelPadding: '0 0 4px', itemMarginBottom: 16},
        Modal: {titleFontSize: 16},
        Segmented: {itemSelectedColor: ink},
    },
}
