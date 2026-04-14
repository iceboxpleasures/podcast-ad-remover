import React from 'react';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Episode, Podcast } from '../types';

function fmtDur(s: number) { if (!s) return ''; const h=Math.floor(s/3600),m=Math.floor((s%3600)/60); return h>0?`${h}h ${m}m`:`${m} min`; }
function fmtDate(u: number) { return new Date(u*1000).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}); }

function Row({ episode: ep, podcast, onSelect, isActive }: { episode: Episode; podcast: Podcast; onSelect: () => void; isActive: boolean }) {
  const img = ep.image || podcast.image;
  return (
    <TouchableOpacity style={[s.row, isActive&&s.rowActive]} onPress={onSelect} activeOpacity={0.75}>
      {img ? <Image source={{ uri: img }} style={s.art} /> : <View style={[s.art,s.artPh]} />}
      <View style={s.info}>
        <Text style={[s.title,isActive&&s.titleActive]} numberOfLines={2}>{ep.title}</Text>
        <View style={s.meta}>
          <Text style={s.metaTxt}>{fmtDate(ep.datePublished)}</Text>
          {ep.duration>0&&<><Text style={s.dot}>·</Text><Text style={s.metaTxt}>{fmtDur(ep.duration)}</Text></>}
          {ep.transcriptUrl&&<><Text style={s.dot}>·</Text><Text style={s.badge}>Transcript</Text></>}
        </View>
      </View>
      {isActive&&<View style={s.activeDot}/>}
    </TouchableOpacity>
  );
}

export default function EpisodeList({ episodes, podcast, onSelect, currentEpisodeId }: { episodes: Episode[]; podcast: Podcast; onSelect: (e: Episode) => void; currentEpisodeId?: number }) {
  return <FlatList data={episodes} keyExtractor={ep=>String(ep.id)} renderItem={({item})=><Row episode={item} podcast={podcast} onSelect={()=>onSelect(item)} isActive={item.id===currentEpisodeId}/>} ItemSeparatorComponent={()=><View style={s.sep}/>} contentContainerStyle={{paddingBottom:100}}/>;
}
const s = StyleSheet.create({ row:{flexDirection:'row',alignItems:'flex-start',paddingHorizontal:16,paddingVertical:12,gap:12}, rowActive:{backgroundColor:'#1a0a2e'}, art:{width:60,height:60,borderRadius:8,flexShrink:0}, artPh:{backgroundColor:'#2c2c2e'}, info:{flex:1,gap:6}, title:{color:'#fff',fontSize:15,fontWeight:'500',lineHeight:20}, titleActive:{color:'#a855f7'}, meta:{flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:4}, metaTxt:{color:'#737373',fontSize:12}, dot:{color:'#404040',fontSize:12}, badge:{color:'#22c55e',fontSize:11,fontWeight:'600',borderWidth:1,borderColor:'#15803d',borderRadius:4,paddingHorizontal:5,paddingVertical:1}, activeDot:{width:8,height:8,borderRadius:4,backgroundColor:'#a855f7',alignSelf:'center'}, sep:{height:1,backgroundColor:'#1c1c1e',marginLeft:88} });
