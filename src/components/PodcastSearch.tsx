import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function PodcastSearch({ onSearch, isLoading, placeholder }: { onSearch: (q: string) => void; isLoading: boolean; placeholder?: string }) {
  const [query, setQuery] = useState('');
  const submit = () => { const t = query.trim(); if (t) onSearch(t); };
  return (
    <View style={s.container}>
      <View style={s.row}>
        <TextInput style={s.input} value={query} onChangeText={setQuery} placeholder={placeholder ?? 'Search podcasts…'} placeholderTextColor="#666" returnKeyType="search" onSubmitEditing={submit} autoCorrect={false} autoCapitalize="none" />
        <TouchableOpacity style={[s.btn, (!query.trim()||isLoading)&&s.btnOff]} onPress={submit} disabled={!query.trim()||isLoading}>
          {isLoading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.btnText}>Search</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}
const s = StyleSheet.create({ container:{paddingHorizontal:16,paddingVertical:12}, row:{flexDirection:'row',gap:10}, input:{flex:1,height:44,backgroundColor:'#1c1c1e',borderRadius:10,borderWidth:1,borderColor:'#333',paddingHorizontal:14,color:'#fff',fontSize:15}, btn:{height:44,paddingHorizontal:20,backgroundColor:'#a855f7',borderRadius:10,justifyContent:'center',alignItems:'center'}, btnOff:{opacity:0.5}, btnText:{color:'#fff',fontWeight:'600',fontSize:15} });
