package com.docquery.repo;
import com.docquery.model.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface ChatRepository extends JpaRepository<ChatMessage,Long>{ List<ChatMessage> findTop50ByUserIdOrderByCreatedAtDesc(Long userId); }
