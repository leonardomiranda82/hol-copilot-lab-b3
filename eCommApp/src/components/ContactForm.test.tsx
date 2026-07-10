import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import ContactForm from './ContactForm'

describe('ContactForm', () => {
  it('renders form and validates inputs, then triggers mailto', async () => {
    const user = userEvent.setup()
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null as any)

    render(<MemoryRouter><ContactForm /></MemoryRouter>)
    await user.click(screen.getByText('Enviar'))
    expect(screen.getByText(/Por favor preencha todos os campos/i)).toBeInTheDocument()

    await user.type(screen.getByPlaceholderText('Nome'), 'Teste')
    await user.type(screen.getByPlaceholderText('Email'), 'teste@example.com')
    await user.type(screen.getByPlaceholderText('Mensagem'), 'Olá')
    await user.click(screen.getByText('Enviar'))

    expect(openSpy).toHaveBeenCalled()
    openSpy.mockRestore()
  })
})
