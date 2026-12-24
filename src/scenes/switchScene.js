export const switchScene = ({ scene: manager }, sceneKey, data) => {
  manager.getScenes(true).forEach(({ scene }) => manager.stop(scene.key));
  manager.start(sceneKey, data);
};
