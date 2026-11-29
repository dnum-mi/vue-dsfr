import { render } from '@testing-library/vue'
// import '@gouvfr/dsfr/dist/core/core.module.js'

import DsfrBadge from './DsfrBadge.vue'

describe('DsfrBadge', () => {
  it('should render a success badge', async () => {
    const label = 'Succès'
    const type = 'success'

    const { getByText } = render(DsfrBadge, {
      props: {
        label,
        type,
      },
    })

    const badge = getByText(label).parentElement

    expect(badge).toHaveClass('fr-badge')
    expect(badge).not.toHaveClass('fr-badge--sm')
    expect(badge).toHaveClass(`fr-badge--${type}`)
  })

  it('should render a small error badge', async () => {
    const label = 'Error'
    const type = 'error'

    const { getByText } = render(DsfrBadge, {
      props: {
        label,
        type,
        small: true,
      },
    })

    const badge = getByText(label).parentElement

    expect(badge).toHaveClass('fr-badge')
    expect(badge).toHaveClass('fr-badge--sm')
    expect(badge).toHaveClass(`fr-badge--${type}`)
  })

  it('should render a standard badge without color accent', async () => {
    const label = 'Standard'

    const { getByText } = render(DsfrBadge, {
      props: {
        label,
        type: 'standard',
      },
    })

    const badge = getByText(label).parentElement

    expect(badge).toHaveClass('fr-badge')
    expect(badge).not.toHaveClass('fr-badge--standard')
  })

  it('should render a standard badge with a color accent', async () => {
    const label = 'Standard glycine'
    const colorAccent = 'purple-glycine'

    const { getByText } = render(DsfrBadge, {
      props: {
        label,
        type: 'standard',
        colorAccent,
      },
    })

    const badge = getByText(label).parentElement

    expect(badge).toHaveClass('fr-badge')
    expect(badge).toHaveClass(`fr-badge--${colorAccent}`)
    expect(badge).not.toHaveClass('fr-badge--standard')
  })

  it('should render a standard badge when no type is given', async () => {
    const label = 'Sans type'

    const { getByText } = render(DsfrBadge, {
      props: {
        label,
      },
    })

    const badge = getByText(label).parentElement

    expect(badge).toHaveClass('fr-badge')
    expect([...(badge?.classList ?? [])].filter(className => /^fr-badge--(?!sm$|no-icon$)/.test(className))).toEqual([])
  })

  it('should render an info badge when type is info', async () => {
    const label = 'Information'

    const { getByText } = render(DsfrBadge, {
      props: {
        label,
        type: 'info',
      },
    })

    const badge = getByText(label).parentElement

    expect(badge).toHaveClass('fr-badge', 'fr-badge--info')
  })

  it('should render the badge in a p tag by default', async () => {
    const label = 'Défaut'

    const { getByText } = render(DsfrBadge, {
      props: {
        label,
      },
    })

    const badge = getByText(label).parentElement

    expect(badge?.tagName).toBe('P')
    expect(badge).toHaveClass('fr-badge')
  })

  it('should render the badge in a span when tagName is span', async () => {
    const label = 'Dans un groupe'

    const { getByText } = render(DsfrBadge, {
      props: {
        label,
        tagName: 'span',
      },
    })

    const badge = getByText(label).parentElement

    expect(badge?.tagName).toBe('SPAN')
    expect(badge).toHaveClass('fr-badge')
  })
})
