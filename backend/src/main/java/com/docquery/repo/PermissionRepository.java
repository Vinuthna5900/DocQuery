package com.docquery.repo;
import com.docquery.model.DocumentPermission;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface PermissionRepository extends JpaRepository<DocumentPermission,Long>{
 List<DocumentPermission> findByUserId(Long userId);
 Optional<DocumentPermission> findByDocumentIdAndUserId(Long documentId,Long userId);
 void deleteByDocumentIdAndUserId(Long documentId,Long userId);
}
