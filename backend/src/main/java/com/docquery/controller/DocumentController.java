package com.docquery.controller;
import com.docquery.model.*;
import com.docquery.repo.*;
import com.docquery.service.*;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.*;
@RestController @RequestMapping("/api/documents")
public class DocumentController {
 private final DocumentService service;private final CurrentUser current;private final DocumentRepository docs;
 public DocumentController(DocumentService s,CurrentUser c,DocumentRepository d){service=s;current=c;docs=d;}
 @PostMapping("/upload") public ResponseEntity<?> upload(@RequestParam("file") MultipartFile file)throws Exception{
  Document d=service.upload(file,current.get());return ResponseEntity.status(201).body(Map.of("id",d.id,"name",d.originalName,"sizeBytes",d.sizeBytes,"status","PROCESSED"));
 }
 @GetMapping public List<Map<String,Object>> list(){return service.accessible(current.get()).stream().map(d->Map.<String,Object>of("id",d.id,"name",d.originalName,"sizeBytes",d.sizeBytes,"uploadedBy",d.uploadedBy,"uploadedAt",d.uploadedAt.toString())).toList();}
 @GetMapping("/{id}") public ResponseEntity<?> detail(@PathVariable Long id){
  Document d=docs.findById(id).orElse(null);if(d==null||!service.canRead(d,current.get()))return ResponseEntity.status(404).body(Map.of("message","Document not found"));return ResponseEntity.ok(Map.of("id",d.id,"name",d.originalName,"textPreview",d.extractedText.substring(0,Math.min(1500,d.extractedText.length()))));
 }
 @DeleteMapping("/{id}") public ResponseEntity<?> delete(@PathVariable Long id){
  AppUser u=current.get();Document d=docs.findById(id).orElse(null);if(d==null)return ResponseEntity.notFound().build();
  if(u.role!=Role.ADMIN&&!d.uploadedBy.equals(u.email))return ResponseEntity.status(403).body(Map.of("message","Only the uploader or admin can delete"));
  d.active=false;docs.save(d);return ResponseEntity.ok(Map.of("message","Document archived"));
 }
}
