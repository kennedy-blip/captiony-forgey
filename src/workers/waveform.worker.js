import { waveformBuckets, findQuietRegions } from '../engine/waveform.js';
self.onmessage=({data})=>{
  try{const result=waveformBuckets(data.channels.map(buffer=>new Float32Array(buffer)),data.sampleRate);self.postMessage({result,quiet:findQuietRegions(result)});}
  catch(error){self.postMessage({error:error.message});}
};
