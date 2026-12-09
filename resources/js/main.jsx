import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ThemeProvider } from 'styled-components'
import { AppRoutes } from './routes/AppRoutes.jsx'
import { AuthProvider } from './contexts/AuthProvider.jsx'
import { AtividadesProvider } from './contexts/AtividadesProvider.jsx'
import { UsuariosProvider } from './contexts/UsuariosProvider.jsx'
import { ParticipacoesProvider } from './contexts/ParticipacoesProvider.jsx'
import { theme } from './styles/theme.js'
import { GlobalStyle } from './styles/GlobalStyle.js'

// Ponto de entrada. Os providers ficam "por fora" das rotas, assim TODAS as páginas
// enxergam o tema (ThemeProvider), o usuário logado (AuthProvider) e os dados dos 3 recursos da API.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <AuthProvider>
        <AtividadesProvider>
          <UsuariosProvider>
            <ParticipacoesProvider>
              <AppRoutes />
            </ParticipacoesProvider>
          </UsuariosProvider>
        </AtividadesProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
)
