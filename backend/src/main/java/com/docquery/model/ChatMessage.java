package com.docquery.model;
import jakarta.persistence.*;
import java.time.Instant;
@Entity @Table(name="chat_messages")
public class ChatMessage {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 @Column(nullable=false) public Long userId;
 @Column(nullable=false,length=4000) public String question;
 @Column(nullable=false,columnDefinition="TEXT") public String answer;
 @Column(length=4000) public String sourcesJson;
 @Column(nullable=false) public Instant createdAt=Instant.now();
 public ChatMessage() {}
}
