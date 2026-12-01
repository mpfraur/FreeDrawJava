package com.example.demo.controller;


import com.example.demo.services.UserService;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;


@Controller
@RequestMapping("/")
public class UserController {

    @Autowired
    private UserService userService;


    @GetMapping("/register")
    public String showRegister(HttpSession session) {
        if (session.getAttribute("username") != null) {
            return "redirect:/app/dashboard";
        }
        return "register";
    }

    @PostMapping("/register")
    public String register(@RequestParam String username, @RequestParam String password, Model model, HttpSession session) {
        if (password.length() < 5) {
            String warn = "Password must be over 5 characters";
            model.addAttribute("warning", warn);
            return "register";
        }

        if (username.isBlank()) {
            model.addAttribute("warning", "username cant be blank");
            return "register";
        }

        if (userService.doesThisUserAlreadyExist(username)) {
            model.addAttribute("warning", username + " already exists");
            return "register";
        }
        userService.createUser(username, password);
        model.addAttribute("message", username + " Has been created ");
        return "register";
    }

    @GetMapping("/login")
    public String showLoginPage(HttpSession session) {
        if (session.getAttribute("username") != null) {
            return "redirect:/app/dashboard";
        }
        return "login";
    }

    @PostMapping("/login")
    public String loginPost(@RequestParam String username, @RequestParam String password, Model model, HttpSession session) {
        if (userService.authenticated(username, password)) {
            session.setAttribute("username", username);
            return "redirect:/app/dashboard";
        } else {
            model.addAttribute("message", "Password or Username Incorrect");
        }
        return "login";
    }

    @GetMapping("/logout")
    public String logout(HttpSession session) {
        session.invalidate();
        return "redirect:/login";
    }

    @GetMapping("/error404")
    public String error() {
        return "error404";
    }
}