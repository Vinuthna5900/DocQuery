package com.docquery.service;
import com.docquery.model.*;
import com.docquery.repo.*;
import org.apache.tika.Tika;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.nio.file.*;
import java.util.*;
@Service
public class DocumentService {
 private final DocumentRepository docs; private final PermissionRepository perms; private final Tika tika=new Tika();
 @Value("${app.upload-dir}") private String uploadDir;
 public DocumentService(DocumentRepository d,PermissionRepository p){docs=d;perms=p;}
 public Document upload(MultipartFile file,AppUser user)throws Exception{
  String name=Paths.get(Objects.requireNonNull(file.getOriginalFilename())).getFileName().toString();
  String lower=name.toLowerCase(); if(!(lower.endsWith(".pdf")||lower.endsWith(".docx")||lower.endsWith(".txt")))throw new IllegalArgumentException("Only PDF, DOCX and TXT files are supported");
  if(file.isEmpty())throw new IllegalArgumentException("File is empty");
  Path dir=Paths.get(uploadDir).toAbsolutePath().normalize();Files.createDirectories(dir);
  String stored=UUID.randomUUID()+"_"+name.replaceAll("[^a-zA-Z0-9._-]","_");Path target=dir.resolve(stored).normalize();
  if(!target.startsWith(dir))throw new IllegalArgumentException("Invalid file name");
  file.transferTo(target);
  String text=tika.parseToString(target.toFile());
  Document d=new Document();d.originalName=name;d.storedName=stored;d.contentType=file.getContentType()==null?"application/octet-stream":file.getContentType();d.sizeBytes=file.getSize();d.uploadedBy=user.email;d.extractedText=text;
  return docs.save(d);
 }
 public List<Document> accessible(AppUser u){
  if(u.role==Role.ADMIN)return docs.findByActiveTrueOrderByUploadedAtDesc();
  Set<Long> ids=new HashSet<>();perms.findByUserId(u.id).forEach(p->ids.add(p.documentId));
  return docs.findByActiveTrueOrderByUploadedAtDesc().stream().filter(d->d.uploadedBy.equals(u.email)||ids.contains(d.id)).toList();
 }
 public boolean canRead(Document d,AppUser u){return u.role==Role.ADMIN||d.uploadedBy.equals(u.email)||perms.findByDocumentIdAndUserId(d.id,u.id).isPresent();}
}
