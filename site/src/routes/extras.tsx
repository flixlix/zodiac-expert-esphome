import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/extras')({
  beforeLoad: () => {
    throw redirect({ to: '/automations', statusCode: 301 })
  },
})
