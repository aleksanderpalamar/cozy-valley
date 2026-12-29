export const createReleasePlugin = ({ packageInfo }) => ({
  name: 'cozy-valley-release',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) =>
      html
        .replaceAll('%GAME_VERSION%', packageInfo.version)
        .replaceAll('%GAME_REPOSITORY%', packageInfo.repository.url),
  },
});
