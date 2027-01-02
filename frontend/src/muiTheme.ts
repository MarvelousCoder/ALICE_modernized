import { createTheme } from '@mui/material/styles'

export const muiTheme = createTheme({
    palette: { primary: { main: '#f97316', contrastText: '#1c1917' } },
    typography: { fontFamily: 'inherit', button: { textTransform: 'none', fontWeight: 700 } },
    shape: { borderRadius: 12 },
    components: {
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    color: 'var(--fg)',
                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--edge)' },
                    '&:hover:not(.Mui-focused) .MuiOutlinedInput-notchedOutline': { borderColor: 'var(--soft)' },
                },
            },
        },
        MuiInputLabel: { styleOverrides: { root: { color: 'var(--soft)', '&.Mui-focused': { color: 'var(--accent-text)' } } } },
        MuiFormHelperText: { styleOverrides: { root: { color: 'var(--soft)' } } },
        MuiInputAdornment: { styleOverrides: { root: { color: 'var(--soft)', '& .MuiIconButton-root': { color: 'inherit' } } } },
    },
})