package com.docquery.controller;
import com.docquery.model.*;
import com.docquery.repo.*;
import com.docquery.service.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;
@RestController @RequestMapping("/api/chat")
public class ChatController {
 private final AnswerService answers;private final DocumentService documents;private final CurrentUser current;private final ChatRepository chats;
 public ChatController(AnswerService a,DocumentService d,CurrentUser c,ChatRepository h){answers=a;documents=d;current=c;chats=h;}
 public record AskRequest(String question){}
 @PostMapping("/ask") public Map<String,Object> ask(@RequestBody AskRequest r){
  if(r.question()==null||r.question().isBlank())throw new IllegalArgumentException("Question is required");
  AppUser u=current.get();var result=answers.answer(r.question(),documents.accessible(u));
  String src=result.sources().stream().map(s->s.documentName()+" ["+s.documentId()+"]").reduce((a,b)->a+", "+b).orElse("");
  ChatMessage m=new ChatMessage();m.userId=u.id;m.question=r.question();m.answer=result.answer();m.sourcesJson=src;chats.save(m);
  return Map.of("answer",result.answer(),"sources",result.sources().stream().map(s->Map.of("documentId",s.documentId(),"documentName",s.documentName(),"excerpt",s.excerpt())).toList(),"messageId",m.id);
 }
 @GetMapping("/history") public List<Map<String,Object>> history(){return chats.findTop50ByUserIdOrderByCreatedAtDesc(current.get().id).stream().map(m->Map.<String,Object>of("id",m.id,"question",m.question,"answer",m.answer,"sources",m.sourcesJson==null?"":m.sourcesJson,"createdAt",m.createdAt.toString())).toList();}
}
