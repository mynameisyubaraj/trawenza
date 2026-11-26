import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/destinations/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/destinations/"!</div>
}
