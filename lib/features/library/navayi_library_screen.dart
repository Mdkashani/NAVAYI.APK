import 'package:audioplayers/audioplayers.dart';
import 'package:flutter/material.dart';
import '../../core/content/navayi_content_service.dart';
import '../../core/theme/navayi_theme.dart';
class NavayiLibraryScreen extends StatefulWidget { const NavayiLibraryScreen({super.key}); @override State<NavayiLibraryScreen> createState()=>_LibraryState(); }
class _LibraryState extends State<NavayiLibraryScreen>{
 late Future<List<Map<String,dynamic>>> items; final player=AudioPlayer(); bool get fa=>Localizations.localeOf(context).languageCode=='fa';
 @override void initState(){super.initState();items=NavayiContentService.loadLibrary();}
 @override void dispose(){player.dispose();super.dispose();}
 void reload()=>setState(()=>items=NavayiContentService.loadLibrary());
 Future<void> play(Map<String,dynamic> c)async{try{final url=await NavayiContentService.signedAudioUrl(c['audio_path'] as String);await player.play(UrlSource(url));}catch(e){if(mounted)ScaffoldMessenger.of(context).showSnackBar(SnackBar(content:Text('$e')));}}
 @override Widget build(BuildContext context)=>FutureBuilder<List<Map<String,dynamic>>>(future:items,builder:(context,s){if(s.connectionState==ConnectionState.waiting)return const Center(child:CircularProgressIndicator());if(s.hasError)return Center(child:Text('${fa?'خطای کتابخانه':'Library error'}: ${s.error}'));final rows=s.data??[];if(rows.isEmpty)return Center(child:Text(fa?'کتابخانه خالی است؛ تجربه بساز تا اینجا ذخیره شود.':'Your library is empty. Generate an experience to save it here.'));return RefreshIndicator(onRefresh:()async=>reload(),child:ListView.builder(padding:const EdgeInsets.all(16),itemCount:rows.length,itemBuilder:(context,i){final row=rows[i];final c=row['content'] as Map<String,dynamic>?;return Card(color:NavayiColors.surface,child:ListTile(title:Text(c?['title']?.toString()??(fa?'محتوای ذخیره‌شده':'Saved content')),subtitle:Text(c?['content_text']?.toString()??'',maxLines:3,overflow:TextOverflow.ellipsis),trailing:PopupMenuButton<String>(onSelected:(v)async{if(v=='play'&&c?['audio_path']!=null)await play(c!);if(v=='remove'){await NavayiContentService.removeFromLibrary(row['id'].toString());reload();}},itemBuilder:(_)=>[if(c?['audio_path']!=null)PopupMenuItem(value:'play',child:Text(fa?'پخش':'Play')),PopupMenuItem(value:'remove',child:Text(fa?'حذف از کتابخانه':'Remove'))])));}));}
}