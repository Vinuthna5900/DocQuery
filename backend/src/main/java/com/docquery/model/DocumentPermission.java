package com.docquery.model;
import jakarta.persistence.*;
@Entity @Table(name="document_permissions", uniqueConstraints=@UniqueConstraint(columnNames={"documentId","userId"}))
public class DocumentPermission {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 @Column(nullable=false) public Long documentId;
 @Column(nullable=false) public Long userId;
 public DocumentPermission() {}
 public DocumentPermission(Long d, Long u){documentId=d;userId=u;}
}
