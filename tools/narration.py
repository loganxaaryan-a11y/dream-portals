#!/usr/bin/env python3
"""Offline production helper for one approved script. No API use without --render."""
from pathlib import Path
import argparse, ast, hashlib, json, os, re, subprocess, urllib.request, urllib.error, wave
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
SAMPLE_RATE = 44100

def read_script(path, clip):
    if path.suffix == '.txt':
        return path.read_text().strip()
    for statement in ast.parse(path.read_text()).body:
        if not isinstance(statement, ast.Assign):
            continue
        if any(isinstance(t, ast.Name) and t.id == 'SCRIPTS' for t in statement.targets):
            return ast.literal_eval(statement.value)[clip]
    raise ValueError("Use a plain text file or a generator with a literal SCRIPTS dictionary")

def segments(text):
    result=[]
    for part in re.split(r'(\[PAUSE:\s*[0-9.]+\])',text):
        clean = ' '.join(part.split())
        if not clean: continue
        if clean.startswith('[PAUSE:'):
            seconds = float(clean[7:-1])
            if not 0 <= seconds <= 30: raise ValueError('Pause is out of range')
            result.append(seconds)
        else:
            if '[' in clean or ']' in clean: raise ValueError('Unrecognised script direction')
            result.append(clean)
    return result

def render(text, previous, following, voice, key):
    payload = dict(text=text, model_id='eleven_multilingual_v2',
                   voice_settings=dict(stability=0.68,similarity_boost=0.75,speed=0.87,style=0.0),
                   previous_text=previous, next_text=following)
    url='https://api.elevenlabs.io/v1/text-to-speech/'+voice+'?output_format=mp3_44100_128'
    req=urllib.request.Request(url,data=json.dumps(payload).encode(),
        headers={'xi-api-key':key,'Content-Type':'application/json','Accept':'audio/mpeg'})
    try:
        with urllib.request.urlopen(req,timeout=90) as response:
            encoded=response.read()
    except urllib.error.HTTPError as error:
        raise SystemExit('Voice service returned HTTP '+str(error.code)+'. No further requests sent.') from None
    return subprocess.run(['ffmpeg','-v','error','-i','pipe:0','-ac','1','-ar',str(SAMPLE_RATE),
                           '-f','s16le','pipe:1'],input=encoded,stdout=subprocess.PIPE,check=True).stdout

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--source',type=Path,default=ROOT/'generate_moon_bus_expanded.py')
    parser.add_argument('--clip',default='departure_1')
    parser.add_argument('--render',type=Path,help='NEW output mp3 path outside the public repo. Uses ElevenLabs credits.')
    args=parser.parse_args()
    script=read_script(args.source,args.clip)
    parts=segments(script)
    lines=[part for part in parts if isinstance(part,str)]
    if not lines: raise SystemExit('Empty script')
    print(len(lines),'voice requests,',sum(map(len,lines)),'text characters,',
          round(sum(x for x in parts if isinstance(x,float)),2),'seconds of inserted pauses.')
    if not args.render:
        print('Dry run. No audio requested.')
        return
    dest=args.render.resolve()
    if dest.exists() or ROOT in dest.parents or dest.suffix.lower()!='.mp3':
        raise SystemExit('Use a new MP3 path outside the public checkout.')
    voice=os.environ.get('ELEVENLABS_VOICE_ID','')
    key=os.environ.get('ELEVENLABS_API_KEY','')
    if not key or not re.fullmatch('[a-zA-Z0-9_-]+',voice):
        raise SystemExit('Set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID in the local environment.')
    dest.parent.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory() as folder:
        source=Path(folder)/'voice.wav'
        with wave.open(str(source),'wb') as output:
            output.setparams((1,2,SAMPLE_RATE,0,'NONE','not compressed'))
            i=0
            for part in parts:
                if isinstance(part,float):
                    output.writeframes(bytes(2*round(SAMPLE_RATE*part)))
                else:
                    output.writeframes(render(part,lines[i-1] if i else '',lines[i+1] if i+1<len(lines) else '',voice,key))
                    i+=1
        subprocess.run(['ffmpeg','-n','-v','error','-i',str(source),'-af',
            'highpass=f=65,lowpass=f=10000,loudnorm=I=-24:TP=-3:LRA=6',
            '-ar','44100','-b:a','128k',str(dest)],check=True)
    dest.with_suffix('.provenance.json').write_text(json.dumps({
        'provider':'ElevenLabs','model':'eleven_multilingual_v2','voice':voice,
        'script_sha256':hashlib.sha256(script.encode()).hexdigest(),
        'mp3_sha256':hashlib.sha256(dest.read_bytes()).hexdigest()
    }, indent=2)+'\n')
    print('Review pronunciation, pauses, licence and cue timing before distribution.')

if __name__=='__main__':
    main()
