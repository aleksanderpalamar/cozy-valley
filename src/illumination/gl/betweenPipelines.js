export const betweenPipelines = ({ pipelines }, work) => {
  pipelines.clear();
  try {
    return work();
  } finally {
    pipelines.rebind();
  }
};
