import { flushPromises, mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import StudentForm from '@/views/students/form.vue'

const mocks = vi.hoisted(() => ({
  find: vi.fn(),
  update: vi.fn(),
  push: vi.fn(),
  success: vi.fn()
}))

vi.mock('vue-router', () => ({
  useRoute: () => ({ params: { id: '15' } }),
  useRouter: () => ({ push: mocks.push })
}))
vi.mock('@/services/students', () => ({
  find: mocks.find,
  update: mocks.update,
  create: vi.fn()
}))
vi.mock('@/utils/sweetPopup2', () => ({
  success: mocks.success,
  error: vi.fn()
}))

const stubs = {
  Header: true,
  Sidebar: true,
  Breadcrumb: true,
  Card: { template: '<section><slot /></section>' },
  Button: { template: '<button type="submit"><slot /></button>' }
}

describe('edição de contato do estudante', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.find.mockResolvedValue({ student: {
      id: 15,
      name: 'Estudante',
      contact: '',
      cpf: '12345678901',
      birth_date: '2005-01-01'
    } })
    mocks.update.mockResolvedValue({ student: { id: 15 }, error: null })
    mocks.success.mockResolvedValue(true)
  })

  it('envia o telefone digitado no campo de contato ao atualizar', async () => {
    const wrapper = mount(StudentForm, { global: { stubs } })
    await flushPromises()

    const contact = wrapper.find('input[inputmode="tel"]')
    await contact.setValue('11987654321')
    expect(contact.element.value).toBe('(11)98765-4321')

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(mocks.update).toHaveBeenCalledWith('15', expect.objectContaining({
      contact: '(11)98765-4321'
    }))
  })

  it('não mostra sucesso nem navega quando a API rejeita a atualização', async () => {
    const { error } = await import('@/utils/sweetPopup2')
    mocks.update.mockResolvedValue({ student: null, error: ['Contato inválido'] })
    const wrapper = mount(StudentForm, { global: { stubs } })
    await flushPromises()

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(error).toHaveBeenCalledWith('Contato inválido')
    expect(mocks.success).not.toHaveBeenCalled()
    expect(mocks.push).not.toHaveBeenCalled()
  })
})
