package com.docquery.controller;
import com.docquery.model.*;
import com.docquery.repo.UserRepository;
import com.docquery.security.JwtService;
import jakarta.validation.constraints.*;
import org.springframework.http.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
@RestController @RequestMapping("/api/auth")
public class AuthController {
 private final UserRepository users;private final PasswordEncoder encoder;private final JwtService jwt; private final com.docquery.service.CurrentUser current;
 public AuthController(UserRepository u,PasswordEncoder e,JwtService j,com.docquery.service.CurrentUser c){users=u;encoder=e;jwt=j;current=c;}
 public record RegisterRequest(@NotBlank String fullName,@Email @NotBlank String email,@Size(min=8) String password){}
 public record LoginRequest(@Email String email,@NotBlank String password){}
 @PostMapping("/register") public ResponseEntity<?> register(@RequestBody RegisterRequest r){
  if(users.existsByEmail(r.email().toLowerCase()))return ResponseEntity.badRequest().body(Map.of("message","Email already registered"));
  AppUser u=new AppUser();u.fullName=r.fullName();u.email=r.email().toLowerCase();u.passwordHash=encoder.encode(r.password());u.role=Role.EMPLOYEE;users.save(u);
  return ResponseEntity.status(201).body(Map.of("message","Account created. You can now log in."));
 }
 @PostMapping("/login") public ResponseEntity<?> login(@RequestBody LoginRequest r){
  AppUser u=users.findByEmail(r.email().toLowerCase()).orElse(null);
  if(u==null||!encoder.matches(r.password(),u.passwordHash))return ResponseEntity.status(401).body(Map.of("message","Invalid email or password"));
  return ResponseEntity.ok(Map.of("token",jwt.generate(u.email),"user",Map.of("id",u.id,"name",u.fullName,"email",u.email,"role",u.role.name())));
 }
 @GetMapping("/me") public Map<String,Object> me(){AppUser u=current.get();return Map.of("id",u.id,"name",u.fullName,"email",u.email,"role",u.role.name());}
}
