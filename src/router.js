import { createRootRoute, createRoute, createRouter } from '@tanstack/react-router'

export function createAppRouter(options) {
  const rootRoute = createRootRoute({ notFoundComponent: () => 'Not found' })
  const postRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/posts/$postId',
    component: () => `Post ${postRoute.useParams().postId}`,
  })
  const docsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/docs/$',
    component: () => `Docs ${docsRoute.useParams()._splat}`,
  })

  return createRouter({ ...options, routeTree: rootRoute.addChildren([postRoute, docsRoute]) })
}
