/** Summarize real decoded PCM. Samples are interleaved conceptually across channels. */
export function quantizeSample(sample){
  if(!Number.isFinite(sample)) throw new Error('Audio contains an invalid sample');
  const scaled=Math.max(-1,Math.min(1,sample))*32767;
  return scaled<0?-Math.floor(-scaled+0.5):Math.floor(scaled+0.5);
}
export function waveformBuckets(channels,sampleRate,bucketMs=20){
  if(!channels.length||!Number.isInteger(sampleRate)||sampleRate<=0||!Number.isInteger(bucketMs)||bucketMs<=0)throw new Error('Invalid audio data');
  const length=channels[0].length;
  if(channels.some(c=>c.length!==length))throw new Error('Audio channels have different lengths');
  const bucketSamples=Math.max(1,Math.round(sampleRate*bucketMs/1000));
  const buckets=[];
  for(let start=0;start<length;start+=bucketSamples){
    let min=32767,max=-32767,sumSquares=0,count=0;
    const end=Math.min(length,start+bucketSamples);
    for(const channel of channels)for(let i=start;i<end;i++){
      const q=quantizeSample(channel[i]);min=Math.min(min,q);max=Math.max(max,q);sumSquares+=q*q;count++;
    }
    if(!Number.isSafeInteger(sumSquares))throw new Error('Waveform bucket exceeds safe integer range');
    buckets.push({min,max,sumSquares,count});
  }
  return {bucketMs:bucketSamples*1000/sampleRate,buckets};
}
export function findQuietRegions(waveform,minDurationMs=350,paddingMs=80){
  // -40 dBFS power threshold, based on quantized full scale 32767.
  const threshold=Math.floor(32767*32767/10000),regions=[];
  let first=null;
  function finish(end){if(first===null)return;const rawStart=first*waveform.bucketMs,rawEnd=end*waveform.bucketMs;if(rawEnd-rawStart>=minDurationMs){const startMs=Math.round(rawStart+paddingMs),endMs=Math.round(rawEnd-paddingMs);if(endMs>startMs)regions.push({startMs,endMs,durationMs:endMs-startMs})}first=null}
  waveform.buckets.forEach((b,i)=>{if(b.count>0&&b.sumSquares<threshold*b.count){if(first===null)first=i}else finish(i)});finish(waveform.buckets.length);return regions;
}
