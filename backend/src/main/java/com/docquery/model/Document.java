package com.docquery.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "documents")
public class Document {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;

    @Column(nullable = false)
    public String originalName;

    @Column(nullable = false)
    public String storedName;

    @Column(nullable = false)
    public String contentType;

    public long sizeBytes;

    @Column(nullable = false)
    public String uploadedBy;

    @Column(nullable = false)
    public Instant uploadedAt = Instant.now();

    @Lob
    @Column(nullable = false, columnDefinition = "LONGTEXT")
    public String extractedText = "";

    @Column(nullable = false)
    public boolean active = true;

    public Document() {}
}