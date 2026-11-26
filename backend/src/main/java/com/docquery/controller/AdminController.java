package com.docquery.controller;
import com.docquery.model.*;
import com.docquery.repo.*;
import com.docquery.service.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;
@RestController @RequestMapping("/api/admin")
public class AdminController {
 private final UserRepository users;private final DocumentRepository docs;private final PermissionRepository perms;
 public AdminController(UserRepository u,DocumentRepository d,PermissionRepository p){users=u;docs=d;perms=p;}
 @GetMapping("/users") public List<Map<String,Object>> users(){return users.findAll().stream().map(u->Map.<String,Object>of("id",u.id,"name",u.fullName,"email",u.email,"role",u.role.name(),"createdAt",u.createdAt.toString())).toList();}
 @PutMapping("/users/{id}/role") public Map<String,Object> role(@PathVariable Long id,@RequestBody Map<String,String> body){
  AppUser u=users.findById(id).orElseThrow();Role r=Role.valueOf(body.get("role").toUpperCase());u.role=r;users.save(u);return Map.of("message","Role updated","role",r.name());
 }
 @PostMapping("/documents/{documentId}/permissions/{userId}") public Map<String,Object> grant(@PathVariable Long documentId,@PathVariable Long userId){
  if(!docs.existsById(documentId)||!users.existsById(userId))throw new IllegalArgumentException("Document or user not found");
  if(perms.findByDocumentIdAndUserId(documentId,userId).isEmpty())perms.save(new DocumentPermission(documentId,userId));
  return Map.of("message","Document access granted");
 }
 @DeleteMapping("/documents/{documentId}/permissions/{userId}") public Map<String,Object> revoke(@PathVariable Long documentId,@PathVariable Long userId){perms.deleteByDocumentIdAndUserId(documentId,userId);return Map.of("message","Document access revoked");}
 @GetMapping("/documents") public List<Map<String,Object>> documents(){return docs.findAll().stream().map(d->Map.<String,Object>of("id",d.id,"name",d.originalName,"uploadedBy",d.uploadedBy,"active",d.active)).toList();}
}
