import Slider from '@react-native-community/slider';
import React from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { usePlayerStore } from '../store/playerStore';
import AdBadge from './AdBadge';

function fmtMs(ms: number) { const t=Math.floor(ms/1000),m=Math.floor(t/60),s=t%60; return `${m}:${String(s).padStart(2,'0')}`; }

export default function AudioPlayer({ variant, onExpand }: { variant: 'mini'|'full'; onExpand?: () => void }) {
  const { episode, podcast, status, positionMs, durationMs, adSegments, adSkipEnabled, currentAdSegment, play, pause, seekTo, skipAd, setAdSkipEnabled } = usePlayerStore();
  if (!episode) return null;
  const isPlaying = status==='playing', isLoading = status==='loading'||status==='buffering';
  const img = episode.image||episode.feedImage||podcast?.image;

  if (variant==='mini') return (
    <TouchableOpacity style={s.mini} onPress={onExpand} activeOpacity={0.9}>
      {img?<Image source={{uri:img}} style={s.miniArt}/>:<View style={[s.miniArt,{backgroundColor:'#333'}]}/>}
      <View style={s.miniInfo}><Text style={s.miniTitle} numberOfLines={1}>{episode.title}</Text><Text style={s.miniPod} numberOfLines={1}>{podcast?.title}</Text></View>
      <TouchableOpacity onPress={isPlaying?pause:play} hitSlop={{top:12,bottom:12,left:12,right:12}}>
        {isLoading?<ActivityIndicator color="#fff" size="small"/>:<Text style={{fontSize:22,color:'#fff'}}>{isPlaying?'⏸':'▶'}</Text>}
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const prog = durationMs>0?positionMs/durationMs:0;
  const markers = adSegments.map(seg=>({ left:durationMs>0?(seg.startTime*1000)/durationMs:0, width:durationMs>0?((seg.endTime-seg.startTime)*1000)/durationMs:0 }));

  return (
    <View style={s.full}>
      {img?<Image source={{uri:img}} style={s.fullArt}/>:<View style={[s.fullArt,{backgroundColor:'#2c2c2e'}]}/>}
      <View style={s.fullMeta}><Text style={s.fullTitle} numberOfLines={2}>{episode.title}</Text><Text style={s.fullPod}>{podcast?.title}</Text></View>
      <AdBadge adSegment={currentAdSegment} onSkip={skipAd} adSkipEnabled={adSkipEnabled}/>
      <View style={s.prog}>
        <View style={s.progTrack}>{markers.map((m,i)=><View key={i} style={[s.adMark,{left:`${m.left*100}%`,width:`${m.width*100}%`}]}/>)}</View>
        <Slider style={{width:'100%',height:40}} minimumValue={0} maximumValue={1} value={prog} onSlidingComplete={v=>seekTo(v*durationMs)} minimumTrackTintColor="#a855f7" maximumTrackTintColor="#404040" thumbTintColor="#a855f7"/>
        <View style={s.timeRow}><Text style={s.time}>{fmtMs(positionMs)}</Text><Text style={s.time}>-{fmtMs(Math.max(0,durationMs-positionMs))}</Text></View>
      </View>
      <View style={s.controls}>
        <TouchableOpacity onPress={()=>seekTo(Math.max(0,positionMs-15000))} style={s.ctrlBtn}><Text style={s.ctrlTxt}>↩ 15</Text></TouchableOpacity>
        <TouchableOpacity style={s.playBtn} onPress={isPlaying?pause:play}>
          {isLoading?<ActivityIndicator color="#fff" size="large"/>:<Text style={s.playIcon}>{isPlaying?'⏸':'▶'}</Text>}
        </TouchableOpacity>
        <TouchableOpacity onPress={()=>seekTo(Math.min(durationMs,positionMs+30000))} style={s.ctrlBtn}><Text style={s.ctrlTxt}>30 ↪</Text></TouchableOpacity>
      </View>
      <TouchableOpacity style={[s.skipToggle,adSkipEnabled&&s.skipOn]} onPress={()=>setAdSkipEnabled(!adSkipEnabled)}>
        <Text style={[s.skipTxt,adSkipEnabled&&s.skipTxtOn]}>{adSkipEnabled?'⚡ Auto-skip ads ON':'⚡ Auto-skip ads OFF'}</Text>
      </TouchableOpacity>
    </View>
  );
}
const s = StyleSheet.create({ mini:{flexDirection:'row',alignItems:'center',backgroundColor:'#1c1c1e',borderTopWidth:1,borderTopColor:'#2c2c2e',paddingHorizontal:12,paddingVertical:10,gap:12}, miniArt:{width:44,height:44,borderRadius:6}, miniInfo:{flex:1}, miniTitle:{color:'#fff',fontSize:14,fontWeight:'600'}, miniPod:{color:'#a3a3a3',fontSize:12,marginTop:2}, full:{flex:1,alignItems:'center',paddingTop:16,gap:12}, fullArt:{width:240,height:240,borderRadius:16,marginBottom:8}, fullMeta:{width:'100%',paddingHorizontal:24,alignItems:'center',gap:4}, fullTitle:{color:'#fff',fontSize:18,fontWeight:'700',textAlign:'center'}, fullPod:{color:'#a3a3a3',fontSize:14}, prog:{width:'100%',paddingHorizontal:16}, progTrack:{position:'absolute',left:16,right:16,height:4,top:18,borderRadius:2,overflow:'hidden'}, adMark:{position:'absolute',height:'100%',backgroundColor:'#f59e0b',opacity:0.7,borderRadius:2}, timeRow:{flexDirection:'row',justifyContent:'space-between',paddingHorizontal:4}, time:{color:'#a3a3a3',fontSize:12}, controls:{flexDirection:'row',alignItems:'center',gap:40,marginTop:8}, ctrlBtn:{padding:8}, ctrlTxt:{color:'#d4d4d4',fontSize:16,fontWeight:'600'}, playBtn:{width:72,height:72,borderRadius:36,backgroundColor:'#a855f7',justifyContent:'center',alignItems:'center'}, playIcon:{fontSize:30,color:'#fff',marginLeft:4}, skipToggle:{borderRadius:20,borderWidth:1,borderColor:'#404040',paddingHorizontal:16,paddingVertical:8,marginTop:4}, skipOn:{borderColor:'#a855f7',backgroundColor:'#1e0a3c'}, skipTxt:{color:'#a3a3a3',fontSize:13,fontWeight:'600'}, skipTxtOn:{color:'#a855f7'} });
