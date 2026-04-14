import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AudioPlayer from '../components/AudioPlayer';
import { detectAds } from '../services/adDetection';
import { fetchTranscript } from '../services/transcriptService';
import { usePlayerStore } from '../store/playerStore';
import { RootStackParamList, TranscriptSegment } from '../types';

export default function PlayerScreen({ navigation, route }: { navigation: NativeStackNavigationProp<RootStackParamList,'Player'>; route: RouteProp<RootStackParamList,'Player'> }) {
  const { episode, podcast } = route.params;
  const didLoad = useRef(false);
  const { episode: curEp, transcript, adSegments, isAnalyzing, positionMs, loadEpisode, play, setTranscript, setAdSegments, setIsAnalyzing } = usePlayerStore();

  useEffect(() => { if (didLoad.current && curEp?.id===episode.id) return; didLoad.current=true; init(); }, [episode.id]);

  async function init() {
    await loadEpisode(episode,podcast); await play();
    setIsAnalyzing(true); setAdSegments([]);
    try {
      const tx = episode.transcriptUrl ? await fetchTranscript(episode.transcriptUrl,episode.id,episode.duration) : null;
      if (tx) { setTranscript(tx); const ads = await detectAds(tx,episode.title,{useKeywords:true,useAI:!!process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY,confidenceThreshold:0.5}); setAdSegments(ads); }
    } catch(e) { console.warn(e); } finally { setIsAnalyzing(false); }
  }

  const posSec = positionMs/1000;
  const activeIdx = transcript?.segments.findIndex((seg,i)=>{ const next=transcript.segments[i+1]; return posSec>=seg.startTime&&(next?posSec<next.startTime:true); })??-1;
  function isAd(seg: TranscriptSegment) { return adSegments.some(a=>seg.startTime>=a.startTime&&seg.endTime<=a.endTime); }
  function fmtSec(s: number) { return `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`; }

  return (
    <SafeAreaView style={s.screen}>
      <TouchableOpacity style={s.back} onPress={()=>navigation.goBack()}><Text style={s.backTxt}>‹ Back</Text></TouchableOpacity>
      <ScrollView contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
        <AudioPlayer variant="full"/>
        <View style={s.section}>
          <View style={s.secHdr}><Text style={s.secTitle}>Ad Detection</Text>{isAnalyzing&&<ActivityIndicator color="#a855f7" size="small" style={{marginLeft:8}}/>}</View>
          {!episode.transcriptUrl&&!isAnalyzing&&<View style={s.noTx}><Text style={s.noTxTxt}>No transcript available. Ad detection requires a transcript.</Text></View>}
          {episode.transcriptUrl&&!isAnalyzing&&adSegments.length===0&&<Text style={s.noAds}>No ads detected.</Text>}
          {adSegments.length>0&&<View style={s.adList}>{adSegments.map((seg,i)=>(
            <View key={i} style={s.adItem}>
              <View style={{flex:1,gap:3}}><Text style={s.adTime}>{fmtSec(seg.startTime)} – {fmtSec(seg.endTime)}</Text><Text style={s.adReason} numberOfLines={2}>{seg.reason}</Text></View>
              <View style={{alignItems:'flex-end',gap:4}}><Text style={s.adConf}>{Math.round(seg.confidence*100)}%</Text><Text style={s.adMethod}>{seg.method==='ai'?'AI':seg.method==='both'?'AI+KW':'KW'}</Text></View>
            </View>
          ))}</View>}
        </View>
        {transcript&&<View style={s.section}><Text style={s.secTitle}>Transcript</Text>
          <View style={s.txBox}>{transcript.segments.map((seg,i)=><Text key={i} style={[s.txSeg,i===activeIdx&&s.txActive,isAd(seg)&&s.txAd]}>{seg.text}{' '}</Text>)}</View>
        </View>}
      </ScrollView>
    </SafeAreaView>
  );
}
const s = StyleSheet.create({ screen:{flex:1,backgroundColor:'#0f0f0f'}, back:{paddingHorizontal:16,paddingTop:8,paddingBottom:4}, backTxt:{color:'#a855f7',fontSize:17,fontWeight:'500'}, content:{paddingBottom:60}, section:{paddingHorizontal:16,paddingTop:20}, secHdr:{flexDirection:'row',alignItems:'center',marginBottom:10}, secTitle:{color:'#fff',fontSize:16,fontWeight:'700'}, noTx:{backgroundColor:'#1c1c1e',borderRadius:10,padding:14}, noTxTxt:{color:'#737373',fontSize:13,lineHeight:18}, noAds:{color:'#22c55e',fontSize:13}, adList:{gap:8}, adItem:{flexDirection:'row',backgroundColor:'#1c1c1e',borderRadius:10,padding:12,borderLeftWidth:3,borderLeftColor:'#f59e0b',gap:10}, adTime:{color:'#f59e0b',fontSize:13,fontWeight:'600'}, adReason:{color:'#a3a3a3',fontSize:12}, adConf:{color:'#d4d4d4',fontSize:13,fontWeight:'700'}, adMethod:{color:'#525252',fontSize:11}, txBox:{backgroundColor:'#1c1c1e',borderRadius:10,padding:14,flexDirection:'row',flexWrap:'wrap'}, txSeg:{color:'#737373',fontSize:13,lineHeight:20}, txActive:{color:'#fff',fontWeight:'500'}, txAd:{color:'#f59e0b',textDecorationLine:'line-through',opacity:0.6} });
