import { useEffect, useState } from 'react'

export const classroomVoice='english-lab:alba'
const hasLocalVoice=!!document.querySelector('meta[name="english-lab-voice"]')
let active:{stop:()=>void}|undefined

export function stopSpeech() {
  active?.stop()
  active=undefined
}

// Use the selected local service only on the device server. No audio or text is kept.
function playLocal(text:string,slow:boolean,finish:(error?:string)=>void) {
  const controller=new AbortController()
  const audio=new Audio()
  let url=''
  const done=(error?:string)=>{
    if(controller.signal.aborted)return
    controller.abort()
    audio.pause()
    if(url)URL.revokeObjectURL(url)
    finish(error)
  }
  active={stop:()=>done()}
  audio.onended=()=>done()
  audio.onerror=()=>done('Playback failed. Check your audio device or select another voice in Settings.')
  const play=async()=>{
    try {
      const response=await fetch('/api/speech',{
        method:'POST',headers:{'Content-Type':'application/json','X-English-Lab':'1'},
        body:JSON.stringify({text,slow}),signal:controller.signal,
      })
      if(!response.ok) throw Error()
      const sound=await response.blob()
      if(controller.signal.aborted)return
      url=URL.createObjectURL(sound)
      audio.src=url
      await audio.play()
    } catch {
      done('The local voice could not speak this text. Try again or choose a browser voice in Settings.')
    }
  }
  void play()
}

export function useSpeech(voiceId: string, slow: boolean) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [notice, setNotice] = useState('')
  const [playing,setPlaying]=useState('')
  useEffect(() => {
    const api = window.speechSynthesis
    if (!api) return stopSpeech
    const update = () => setVoices(api.getVoices().filter(v => /^en([-_]|$)/i.test(v.lang)))
    update()
    api.addEventListener('voiceschanged', update)
    return () => {
      api.removeEventListener('voiceschanged', update)
      stopSpeech()
    }
  }, [])
  const speak = (text: string, speed = slow) => {
    stopSpeech()
    const finish=(message?:string)=>{
      setPlaying('')
      if (message) setNotice(message)
    }
    setPlaying(text)
    setNotice('')
    const selected = voices.find(v => v.voiceURI === voiceId)
    if (hasLocalVoice && !selected) {
      playLocal(text,speed,finish)
      return
    }
    const voice = selected ?? voices.find(v => v.localService) ?? voices[0]
    const api = window.speechSynthesis
    if (!api || !voice || !window.SpeechSynthesisUtterance) {
      finish('No English voice available. Install an English speech voice on this device or try another browser.')
      return
    }
    try {
      const sentence = new SpeechSynthesisUtterance(text)
      sentence.voice = voice
      sentence.lang = voice.lang
      sentence.rate = speed ? 0.68 : 0.96
      sentence.onend=()=>finish()
      sentence.onerror = e => {
        if (!['interrupted', 'canceled'].includes(e.error)) finish('Could not play this voice. Choose another English voice in Settings.')
      }
      active={stop:()=>{sentence.onend=null;sentence.onerror=null;api.cancel();finish()}}
      api.speak(sentence)
    } catch {
      finish('Speech playback is unavailable in this browser.')
    }
  }
  return { voices, hasLocalVoice, speak, playing, notice, setNotice }
}
