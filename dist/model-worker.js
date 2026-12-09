/* Network requests fetch model/runtime files. Visitor questions stay on this device. */
let generator, TextStreamer;
self.onmessage=async({data})=>{
  try {
    if(data.type==='load'){
      const runtime=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.3/dist/transformers.min.js');
      const {pipeline,env}=runtime;
      TextStreamer=runtime.TextStreamer;
      env.allowLocalModels=false;
      env.backends.onnx.wasm.numThreads=1;
      generator=await pipeline('text-generation','onnx-community/Qwen2.5-0.5B-Instruct',{dtype:'q4',device:'wasm',progress_callback:event=>{
        if(event.status==='progress'&&event.total>1000000)self.postMessage({type:'progress',text:'Downloading · '+Math.round(event.progress)+'%'});
      }});
      self.postMessage({text:'ready'});return;
    }
    let draft="";
    const streamer=new TextStreamer(generator.tokenizer,{skip_prompt:true,skip_special_tokens:true,callback_function:part=>{draft+=part;self.postMessage({type:"token",text:draft})}});
    const response=await generator([{role:'system',content:data.instructions},{role:'user',content:data.prompt}],{streamer,max_new_tokens:90,do_sample:false,repetition_penalty:1.08});
    const messages=response[0].generated_text;
    self.postMessage({text:messages.at(-1).content.trim()});
  }catch(error){self.postMessage({error:String(error.message||error)})}
};
