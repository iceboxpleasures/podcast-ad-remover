import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getEpisodes } from '../api/podcastIndex';
import AudioPlayer from '../components/AudioPlayer';
import EpisodeList from '../components/EpisodeList';
import { usePlayerStore } from '../store/playerStore';
import { Episode, RootStackParamList } from '../types';

export default function PodcastScreen({ navigation, route }: { navigation: NativeStackNavigationProp<RootStackParamList,'Podcast'>; route: RouteProp<RootStackParamList,'Podcast'> }) {
  const { podcast } = route.params;
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string|null>(null);
  const { episode: curEp } = usePlayerStore();

  useEffect(() => { load(); }, [podcast.id]);
  async function load() { setIsLoading(true); setError(null); try { setEpisodes(await getEpisodes(podcast.id,50)); } catch { setError('Failed to load episodes.'); } finally { setIsLoading(false); } }

  return (
    <SafeAreaView style={s.screen}>
      <View style={s.header}>
        {podcast.image?<Image source={{uri:podcast.image}} style={s.art}/>:<View style={[s.art,{backgroundColor:'#2c2c2e'}]}/>}
        <View style={s.headerInfo}><Text style={s.title} numberOfLines={3}>{podcast.title}</Text><Text style={s.author}>{podcast.author}</Text>{podcast.episodeCount>0&&<Text style={s.epCount}>{podcast.episodeCount} episodes</Text>}</View>
      </View>
      {podcast.description&&<ScrollView style={s.descWrap} nestedScrollEnabled><Text style={s.desc} numberOfLines={4}>{podcast.description.replace(/<[^>]+>/g,'')}</Text></ScrollView>}
      <View style={s.divider}/>
      {isLoading?<View style={s.center}><ActivityIndicator color="#a855f7" size="large"/></View>
        :error?<View style={s.center}><Text style={s.err}>{error}</Text><TouchableOpacity onPress={load} style={s.retry}><Text style={s.retryTxt}>Retry</Text></TouchableOpacity></View>
        :<EpisodeList episodes={episodes} podcast={podcast} onSelect={ep=>navigation.navigate('Player',{episode:ep,podcast})} currentEpisodeId={curEp?.id}/>}
      {curEp&&<AudioPlayer variant="mini" onExpand={()=>{ const pod=usePlayerStore.getState().podcast; if(pod&&curEp) navigation.navigate('Player',{episode:curEp,podcast:pod}); }}/>}
    </SafeAreaView>
  );
}
const s = StyleSheet.create({ screen:{flex:1,backgroundColor:'#0f0f0f'}, header:{flexDirection:'row',padding:16,gap:14,alignItems:'flex-start'}, art:{width:100,height:100,borderRadius:12,flexShrink:0}, headerInfo:{flex:1,gap:4,paddingTop:2}, title:{color:'#fff',fontSize:17,fontWeight:'700',lineHeight:22}, author:{color:'#a3a3a3',fontSize:13}, epCount:{color:'#525252',fontSize:12,marginTop:2}, descWrap:{maxHeight:80,paddingHorizontal:16}, desc:{color:'#737373',fontSize:13,lineHeight:18,paddingBottom:8}, divider:{height:1,backgroundColor:'#1c1c1e',marginTop:8,marginBottom:4}, center:{flex:1,justifyContent:'center',alignItems:'center',gap:12}, err:{color:'#ef4444',fontSize:14}, retry:{borderWidth:1,borderColor:'#404040',borderRadius:8,paddingHorizontal:20,paddingVertical:8}, retryTxt:{color:'#d4d4d4',fontSize:14} });
