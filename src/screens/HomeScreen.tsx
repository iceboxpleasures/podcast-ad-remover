import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getTrendingPodcasts, searchPodcasts } from '../api/podcastIndex';
import PodcastSearch from '../components/PodcastSearch';
import { Podcast, RootStackParamList } from '../types';

export default function HomeScreen({ navigation }: { navigation: NativeStackNavigationProp<RootStackParamList,'Home'> }) {
  const [podcasts, setPodcasts] = useState<Podcast[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isTrendingLoading, setIsTrendingLoading] = useState(true);
  const [isTrending, setIsTrending] = useState(true);
  const [error, setError] = useState<string|null>(null);

  useEffect(() => { load(); }, []);

  async function load() { setIsTrendingLoading(true); setError(null); try { setPodcasts(await getTrendingPodcasts(20)); setIsTrending(true); } catch { setError('Failed to load trending. Check your API credentials.'); } finally { setIsTrendingLoading(false); } }
  async function handleSearch(q: string) { setIsSearching(true); setError(null); try { setPodcasts(await searchPodcasts(q)); setIsTrending(false); } catch { setError('Search failed.'); } finally { setIsSearching(false); } }

  return (
    <SafeAreaView style={s.screen}>
      <View style={s.header}><Text style={s.logo}>🎙 PodClean</Text><Text style={s.tagline}>Podcasts without ads</Text></View>
      <PodcastSearch onSearch={handleSearch} isLoading={isSearching}/>
      {error ? <View style={s.center}><Text style={s.err}>{error}</Text></View>
        : isTrendingLoading ? <View style={s.center}><ActivityIndicator color="#a855f7" size="large"/><Text style={s.loadTxt}>Loading trending…</Text></View>
        : <FlatList data={podcasts} keyExtractor={p=>String(p.id)} ListHeaderComponent={<Text style={s.sectionHdr}>{isTrending?'Trending Podcasts':`${podcasts.length} results`}</Text>}
            renderItem={({item})=>(
              <TouchableOpacity style={s.card} onPress={()=>navigation.navigate('Podcast',{podcast:item})} activeOpacity={0.8}>
                {item.image?<Image source={{uri:item.image}} style={s.cardArt}/>:<View style={[s.cardArt,{backgroundColor:'#2c2c2e'}]}/>}
                <View style={s.cardInfo}><Text style={s.cardTitle} numberOfLines={2}>{item.title}</Text><Text style={s.cardAuthor} numberOfLines={1}>{item.author}</Text>{item.episodeCount>0&&<Text style={s.cardEp}>{item.episodeCount} episodes</Text>}</View>
              </TouchableOpacity>
            )} contentContainerStyle={{paddingBottom:40}} showsVerticalScrollIndicator={false}/>}
    </SafeAreaView>
  );
}
const s = StyleSheet.create({ screen:{flex:1,backgroundColor:'#0f0f0f'}, header:{paddingHorizontal:20,paddingTop:16,paddingBottom:4}, logo:{color:'#fff',fontSize:26,fontWeight:'800'}, tagline:{color:'#737373',fontSize:13,marginTop:2}, center:{flex:1,justifyContent:'center',alignItems:'center',gap:12}, loadTxt:{color:'#737373',fontSize:14}, err:{color:'#ef4444',textAlign:'center',paddingHorizontal:32,fontSize:14}, sectionHdr:{color:'#737373',fontSize:13,fontWeight:'600',textTransform:'uppercase',letterSpacing:0.5,paddingHorizontal:16,paddingBottom:10}, card:{flexDirection:'row',paddingHorizontal:16,paddingVertical:10,gap:14,alignItems:'flex-start'}, cardArt:{width:72,height:72,borderRadius:10,flexShrink:0}, cardInfo:{flex:1,gap:4}, cardTitle:{color:'#fff',fontSize:15,fontWeight:'600',lineHeight:20}, cardAuthor:{color:'#a3a3a3',fontSize:13}, cardEp:{color:'#525252',fontSize:12} });
