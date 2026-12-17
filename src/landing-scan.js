import { defaultProject, scan } from './engine.js';

// A fresh native program, isolated from the user's saved Studio document.
export function createLandingScan(lesson = 'hold') {
  if (!['hold','latch'].includes(lesson)) throw new TypeError('Unknown native lesson.');
  const project = defaultProject();
  project.name = lesson === 'latch' ? 'Start / stop seal-in lesson' : 'Start / stop scan study';
  project.rungs = project.rungs.slice(0, 1);
  if (lesson === 'latch') project.rungs[0].branches.push([{tag:'Motor',mode:'NO'},{tag:'Stop',mode:'NC'}]);
  return {lesson, project, inputs:{Start:false, Stop:false}, runtime:{}, scans:0};
}
export function stepLandingScan(model, inputs = model.inputs) {
  if (typeof inputs.Start !== 'boolean' || typeof inputs.Stop !== 'boolean') throw new TypeError('Preview inputs must be Boolean.');
  const nextInputs = {Start:inputs.Start, Stop:inputs.Stop};
  return {...model, inputs:nextInputs, runtime:scan(model.project, nextInputs, model.runtime, 100), scans:model.scans + 1};
}
