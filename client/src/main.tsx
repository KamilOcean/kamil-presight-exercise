import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Theme } from '@radix-ui/themes'
import '@radix-ui/themes/styles.css'
import '@/assets/styles.css'
import App from '@/App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Theme
        accentColor='teal'
        grayColor='slate'
        radius='large'
        scaling='100%'
        panelBackground='solid'
      >
        <App />
      </Theme>
    </BrowserRouter>
  </StrictMode>
)
