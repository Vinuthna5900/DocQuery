package com.docquery.service;
import com.docquery.model.AppUser;
import com.docquery.repo.UserRepository;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
@Component
public class CurrentUser {
 private final UserRepository users;
 public CurrentUser(UserRepository u){users=u;}
 public AppUser get(){var a=SecurityContextHolder.getContext().getAuthentication(); if(a==null)throw new RuntimeException("Please login"); return users.findByEmail(a.getName()).orElseThrow();}
}
