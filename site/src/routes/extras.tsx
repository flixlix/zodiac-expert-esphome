import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/extras')({
  beforeLoad: () => {
    throw redirect({ to: '/setup', statusCode: 301 })
  },
})
