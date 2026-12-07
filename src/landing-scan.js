import { defaultProject, scan } from './engine.js';

// A fresh native program, isolated from the user's saved Studio document.
export function createLandingScan() {
  const project = defaultProject();
  project.name = 'Start / stop scan study';
  project.rungs = project.rungs.slice(0, 1);
  return {project, inputs:{Start:false, Stop:false}, runtime:{}, scans:0};
}
export function stepLandingScan(model, inputs = model.inputs) {
  if (typeof inputs.Start !== 'boolean' || typeof inputs.Stop !== 'boolean') throw new TypeError('Preview inputs must be Boolean.');
  const nextInputs = {Start:inputs.Start, Stop:inputs.Stop};
  return {...model, inputs:nextInputs, runtime:scan(model.project, nextInputs, model.runtime, 100), scans:model.scans + 1};
}
