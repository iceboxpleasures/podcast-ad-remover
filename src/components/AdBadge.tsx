import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { AdSegment } from '../types';

export default function AdBadge({ adSegment, onSkip, adSkipEnabled }: { adSegment: AdSegment | null; onSkip: () => void; adSkipEnabled: boolean }) {
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(opacity, { toValue: adSegment ? 1 : 0, duration: 200, useNativeDriver: true }).start(); }, [adSegment]);
  if (!adSegment) return null;
  return (
    <Animated.View style={[s.container, { opacity }]}>
      <View style={s.badge}>
        <View style={s.row}><View style={s.dot} /><Text style={s.label}>AD DETECTED</Text><Text style={s.meta}>{adSegment.method === 'ai' ? 'AI' : adSegment.method === 'both' ? 'AI+KW' : 'Keywords'} · {Math.round(adSegment.confidence*100)}%</Text></View>
        <Text style={s.reason} numberOfLines={1}>{adSegment.reason}</Text>
      </View>
      {!adSkipEnabled && <TouchableOpacity style={s.skipBtn} onPress={onSkip}><Text style={s.skipText}>Skip Ad</Text></TouchableOpacity>}
    </Animated.View>
  );
}
const s = StyleSheet.create({ container:{flexDirection:'row',alignItems:'center',gap:10,paddingHorizontal:16,paddingVertical:8}, badge:{flex:1,backgroundColor:'#2a1a00',borderColor:'#f59e0b',borderWidth:1,borderRadius:8,paddingHorizontal:12,paddingVertical:8}, row:{flexDirection:'row',alignItems:'center',gap:8,marginBottom:2}, dot:{width:8,height:8,borderRadius:4,backgroundColor:'#f59e0b'}, label:{color:'#f59e0b',fontWeight:'700',fontSize:12}, meta:{color:'#a3a3a3',fontSize:11,marginLeft:'auto'}, reason:{color:'#d4d4d4',fontSize:12}, skipBtn:{backgroundColor:'#f59e0b',borderRadius:8,paddingHorizontal:14,paddingVertical:10}, skipText:{color:'#000',fontWeight:'700',fontSize:13} });
